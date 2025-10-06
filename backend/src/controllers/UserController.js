const { body, validationResult } = require('express-validator');
const Usuario = require('../models/Usuario');

class UserController {
  // Validações para atualização de perfil
  static validacoesAtualizacao = [
    body('nome_completo')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Nome deve ter entre 2 e 100 caracteres'),
    
    body('curso')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Curso deve ter entre 2 e 100 caracteres'),
    
    body('semestre')
      .optional()
      .trim()
      .isLength({ min: 1, max: 20 })
      .withMessage('Semestre deve ter entre 1 e 20 caracteres'),
    
    body('materias')
      .optional()
      .isArray()
      .withMessage('Matérias deve ser um array')
  ];

  // Obter perfil do usuário atual
  static async obterPerfil(req, res) {
    try {
      const usuario = req.usuario;
      
      res.json({
        usuario: usuario.toJSON()
      });
    } catch (error) {
      console.error('Erro ao obter perfil:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Atualizar perfil do usuário
  static async atualizarPerfil(req, res) {
    try {
      // Verificar validações
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Dados inválidos',
          detalhes: errors.array()
        });
      }

      const userId = req.userId;
      const dadosAtualizacao = req.body;

      // Remover campos que não devem ser atualizados
      delete dadosAtualizacao.id;
      delete dadosAtualizacao.email_institucional;
      delete dadosAtualizacao.senha;
      delete dadosAtualizacao.senha_hash;

      await Usuario.atualizarPerfil(userId, dadosAtualizacao);

      // Buscar usuário atualizado
      const usuarioAtualizado = await Usuario.buscarPorId(userId);

      res.json({
        message: 'Perfil atualizado com sucesso',
        usuario: usuarioAtualizado.toJSON()
      });

    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Buscar usuários para convite (autocomplete)
  static async buscarParaConvite(req, res) {
    try {
      const { q } = req.query;
      const userId = req.userId;

      if (!q || q.trim().length < 2) {
        return res.status(400).json({
          error: 'Termo de busca deve ter pelo menos 2 caracteres'
        });
      }

      const usuarios = await Usuario.buscarParaConvite(q.trim(), userId, 10);

      res.json({
        usuarios
      });

    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Obter estatísticas do usuário
  static async obterEstatisticas(req, res) {
    try {
      const userId = req.userId;
      const database = require('../database/database');

      // Buscar estatísticas
      const [
        gruposCriados,
        gruposParticipa,
        convitesPendentes,
        solicitacoesPendentes
      ] = await Promise.all([
        // Grupos criados pelo usuário
        database.get(
          'SELECT COUNT(*) as total FROM grupos WHERE id_criador = ? AND status = "ativo"',
          [userId]
        ),
        // Grupos que participa
        database.get(
          `SELECT COUNT(*) as total FROM membros_grupo mg
           JOIN grupos g ON mg.id_grupo = g.id
           WHERE mg.id_usuario = ? AND mg.status = 'ativo' AND g.status = 'ativo'`,
          [userId]
        ),
        // Convites pendentes recebidos
        database.get(
          'SELECT COUNT(*) as total FROM convites_grupo WHERE id_usuario_convidado = ? AND status_convite = "pendente"',
          [userId]
        ),
        // Solicitações pendentes enviadas
        database.get(
          'SELECT COUNT(*) as total FROM solicitacoes_grupo WHERE id_usuario_solicitante = ? AND status_solicitacao = "pendente"',
          [userId]
        )
      ]);

      res.json({
        estatisticas: {
          grupos_criados: gruposCriados.total,
          grupos_participa: gruposParticipa.total,
          convites_pendentes: convitesPendentes.total,
          solicitacoes_pendentes: solicitacoesPendentes.total
        }
      });

    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Listar grupos do usuário
  static async listarGrupos(req, res) {
    try {
      const userId = req.userId;
      const database = require('../database/database');

      const grupos = await database.all(
        `SELECT 
           g.id,
           g.nome_grupo,
           g.materia,
           g.objetivo,
           g.local,
           g.participantes_atual,
           g.limite_participantes,
           g.data_criacao,
           mg.papel,
           mg.data_entrada
         FROM grupos g
         JOIN membros_grupo mg ON g.id = mg.id_grupo
         WHERE mg.id_usuario = ? AND mg.status = 'ativo' AND g.status = 'ativo'
         ORDER BY mg.data_entrada DESC`,
        [userId]
      );

      res.json({
        grupos: grupos.map(grupo => ({
          id: grupo.id,
          nome_grupo: grupo.nome_grupo,
          materia: grupo.materia,
          objetivo: grupo.objetivo,
          local: grupo.local,
          participantes: `${grupo.participantes_atual}/${grupo.limite_participantes}`,
          papel: grupo.papel,
          data_entrada: grupo.data_entrada,
          data_criacao: grupo.data_criacao
        }))
      });

    } catch (error) {
      console.error('Erro ao listar grupos:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }
}

module.exports = UserController;