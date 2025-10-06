const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Usuario = require('../models/Usuario');
const EmailService = require('../services/EmailService');

class AuthController {
  // Validações para registro
  static validacoesCadastro = [
    body('nome')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Nome deve ter entre 2 e 100 caracteres')
      .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
      .withMessage('Nome deve conter apenas letras e espaços'),
    
    body('email')
      .isEmail()
      .withMessage('Email inválido')
      .normalizeEmail(),
      // Temporariamente desabilitado para desenvolvimento
      // .custom((email) => {
      //   if (!EmailService.validarEmailInstitucional(email)) {
      //     throw new Error('Email deve ser de uma instituição educacional válida');
      //   }
      //   return true;
      // }),
    
    body('curso')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Curso deve ter entre 2 e 100 caracteres'),
    
    body('semestre')
      .trim()
      .isLength({ min: 1, max: 20 })
      .withMessage('Semestre deve ter entre 1 e 20 caracteres'),
    
    body('password')
      .isLength({ min: 6 })
      .withMessage('Senha deve ter no mínimo 6 caracteres'),
    
    body('materias')
      .optional()
      .isArray()
      .withMessage('Matérias deve ser um array')
  ];

  // Validações para login
  static validacoesLogin = [
    body('email')
      .isEmail()
      .withMessage('Email inválido')
      .normalizeEmail(),
    
    body('password')
      .notEmpty()
      .withMessage('Senha é obrigatória')
  ];

  // Registro de usuário
  static async cadastrar(req, res) {
    try {
      // Verificar validações
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Dados inválidos',
          detalhes: errors.array()
        });
      }

      const {
        nome,
        email,
        curso,
        semestre,
        password,
        materias = []
      } = req.body;

      // Verificar se usuário já existe
      const usuarioExistente = await Usuario.buscarPorEmail(email);
      if (usuarioExistente) {
        return res.status(409).json({
          error: 'Este email já está cadastrado'
        });
      }

      // Verificar se email está ativo (opcional - comentado para desenvolvimento)
      // const emailAtivo = await EmailService.verificarEmailAtivo(email_institucional);
      // if (!emailAtivo) {
      //   return res.status(400).json({
      //     error: 'Email institucional inativo ou inválido'
      //   });
      // }

      // Criptografar senha
      const saltRounds = 12;
      const senha_hash = await bcrypt.hash(password, saltRounds);

      // Gerar token de verificação
      const emailService = new EmailService();
      const token_verificacao = emailService.gerarTokenVerificacao();

      // Criar usuário
      const userId = await Usuario.criar({
        nome,
        email,
        curso,
        semestre,
        senha_hash,
        materias,
        token_verificacao
      });

      // Enviar email de verificação
      let emailEnviado = false;
      try {
        await emailService.enviarEmailVerificacao(
          email,
          nome,
          token_verificacao
        );
        emailEnviado = true;
      } catch (emailError) {
        console.error('Erro ao enviar email de verificação:', emailError);
        // Para desenvolvimento, continua sem email
        emailEnviado = false;
      }

      res.status(201).json({
        message: 'Usuário cadastrado com sucesso! Verifique seu email para ativar a conta.',
        userId,
        email_enviado: emailEnviado
      });

    } catch (error) {
      console.error('Erro no cadastro:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Login de usuário
  static async login(req, res) {
    try {
      // Verificar validações
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Dados inválidos',
          detalhes: errors.array()
        });
      }

      const { email, password } = req.body;

      // Buscar usuário
      const usuario = await Usuario.buscarPorEmail(email);
      if (!usuario) {
        return res.status(401).json({
          error: 'Email ou senha incorretos'
        });
      }

      // Verificar senha
      const senhaValida = await bcrypt.compare(password, usuario.senha_hash);
      if (!senhaValida) {
        return res.status(401).json({
          error: 'Email ou senha incorretos'
        });
      }

      // Verificar se email foi verificado (temporariamente desabilitado para desenvolvimento)
      if (!usuario.email_verificado && process.env.NODE_ENV === 'production') {
        return res.status(401).json({
          error: 'Email não verificado. Verifique sua caixa de entrada.',
          codigo: 'EMAIL_NAO_VERIFICADO'
        });
      }

      // Verificar status do usuário
      if (usuario.status !== 'ativo') {
        return res.status(401).json({
          error: 'Conta inativa. Entre em contato com o suporte.'
        });
      }

      // Gerar JWT
      const token = jwt.sign(
        { 
          id: usuario.id,
          email: usuario.email 
        },
        process.env.JWT_SECRET || 'seu-jwt-secret-aqui',
        { 
          expiresIn: process.env.JWT_EXPIRES_IN || '7d' 
        }
      );

      res.json({
        message: 'Login realizado com sucesso',
        token,
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          curso: usuario.curso,
          semestre: usuario.semestre,
          data_criacao: usuario.data_criacao,
          email_verificado: usuario.email_verificado
        }
      });

    } catch (error) {
      console.error('Erro no login:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Verificar email
  static async verificarEmail(req, res) {
    try {
      const { token } = req.params;

      if (!token) {
        return res.status(400).json({
          error: 'Token de verificação é obrigatório'
        });
      }

      // Buscar usuário pelo token
      const usuario = await Usuario.buscarPorTokenVerificacao(token);
      if (!usuario) {
        return res.status(400).json({
          error: 'Token de verificação inválido ou expirado'
        });
      }

      // Verificar se já foi verificado
      if (usuario.email_verificado) {
        return res.status(400).json({
          error: 'Email já verificado'
        });
      }

      // Verificar email
      await Usuario.verificarEmail(usuario.id);

      res.json({
        message: 'Email verificado com sucesso! Agora você pode fazer login.'
      });

    } catch (error) {
      console.error('Erro na verificação de email:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Reenviar email de verificação
  static async reenviarVerificacao(req, res) {
    try {
      const { email_institucional } = req.body;

      if (!email_institucional) {
        return res.status(400).json({
          error: 'Email é obrigatório'
        });
      }

      const usuario = await Usuario.buscarPorEmail(email_institucional);
      if (!usuario) {
        return res.status(404).json({
          error: 'Usuário não encontrado'
        });
      }

      if (usuario.email_verificado) {
        return res.status(400).json({
          error: 'Email já verificado'
        });
      }

      // Gerar novo token
      const emailService = new EmailService();
      const novoToken = emailService.gerarTokenVerificacao();

      // Atualizar token no banco
      await Usuario.atualizarPerfil(usuario.id, { token_verificacao: novoToken });

      // Enviar email
      await emailService.enviarEmailVerificacao(
        usuario.email_institucional,
        usuario.nome_completo,
        novoToken
      );

      res.json({
        message: 'Email de verificação reenviado com sucesso'
      });

    } catch (error) {
      console.error('Erro ao reenviar verificação:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Verificar token (middleware para rotas protegidas)
  static async verificarToken(req, res) {
    try {
      // O middleware auth já validou o token e adicionou o usuário à requisição
      res.json({
        message: 'Token válido',
        usuario: req.usuario.toJSON()
      });
    } catch (error) {
      console.error('Erro na verificação de token:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Refresh token
  static async refreshToken(req, res) {
    try {
      // Usar o usuário já validado pelo middleware
      const usuario = req.usuario;

      // Gerar novo token
      const novoToken = jwt.sign(
        { 
          id: usuario.id,
          email: usuario.email_institucional 
        },
        process.env.JWT_SECRET,
        { 
          expiresIn: process.env.JWT_EXPIRES_IN || '7d' 
        }
      );

      res.json({
        message: 'Token renovado com sucesso',
        token: novoToken,
        usuario: usuario.toJSON()
      });

    } catch (error) {
      console.error('Erro ao renovar token:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }
}

module.exports = AuthController;