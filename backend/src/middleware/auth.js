const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const auth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      return res.status(401).json({ 
        error: 'Token de acesso requerido' 
      });
    }

    const token = authHeader.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        error: 'Token de acesso inválido' 
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Verificar se o usuário ainda existe e está ativo
      const usuario = await Usuario.buscarPorId(decoded.id);
      
      if (!usuario) {
        return res.status(401).json({ 
          error: 'Usuário não encontrado' 
        });
      }

      if (usuario.status !== 'ativo') {
        return res.status(401).json({ 
          error: 'Usuário inativo' 
        });
      }

      // Verificação de email opcional em desenvolvimento
      if (!usuario.email_verificado && process.env.NODE_ENV === 'production') {
        return res.status(401).json({ 
          error: 'Email não verificado',
          code: 'EMAIL_NAO_VERIFICADO'
        });
      }

      req.usuario = usuario;
      req.userId = usuario.id;
      next();
      
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({ 
          error: 'Token expirado',
          code: 'TOKEN_EXPIRED'
        });
      }
      
      if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({ 
          error: 'Token inválido' 
        });
      }
      
      throw jwtError;
    }
    
  } catch (error) {
    console.error('Erro no middleware de autenticação:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor' 
    });
  }
};

// Middleware para verificar se o usuário é admin de um grupo
const adminGroup = async (req, res, next) => {
  try {
    const { groupId } = req.params;
    const userId = req.userId;

    const database = require('../database/database');
    
    const membro = await database.get(
      `SELECT papel FROM membros_grupo 
       WHERE id_grupo = ? AND id_usuario = ? AND status = 'ativo'`,
      [groupId, userId]
    );

    if (!membro) {
      return res.status(403).json({ 
        error: 'Você não é membro deste grupo' 
      });
    }

    if (membro.papel !== 'admin') {
      return res.status(403).json({ 
        error: 'Você precisa ser administrador do grupo' 
      });
    }

    next();
  } catch (error) {
    console.error('Erro no middleware de admin do grupo:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor' 
    });
  }
};

// Middleware opcional - não requer autenticação, mas adiciona dados do usuário se disponível
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      return next();
    }

    const token = authHeader.replace('Bearer ', '');
    
    if (!token) {
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const usuario = await Usuario.buscarPorId(decoded.id);
      
      if (usuario && usuario.status === 'ativo' && usuario.email_verificado) {
        req.usuario = usuario;
        req.userId = usuario.id;
      }
    } catch (jwtError) {
      // Ignora erros de JWT no middleware opcional
      console.log('Token inválido no middleware opcional:', jwtError.message);
    }
    
    next();
  } catch (error) {
    console.error('Erro no middleware de autenticação opcional:', error);
    next(); // Continua mesmo com erro
  }
};

module.exports = {
  auth,
  adminGroup,
  optionalAuth
};