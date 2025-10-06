const { body, validationResult } = require('express-validator');
const Grupo = require('../models/Grupo');
const database = require('../database/database');

class GroupController {
  // Validações para criação de grupo
  static validacoesCriacao = [
    body('nome_grupo')
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage('Nome do grupo deve ter entre 3 e 100 caracteres')
      .custom(async (nome) => {
        // Verificar palavras proibidas
        const configRow = await database.get(
          'SELECT valor FROM configuracoes_sistema WHERE chave = ?',
          ['palavras_proibidas']
        );
        
        if (configRow) {
          const palavrasProibidas = JSON.parse(configRow.valor);
          const nomeMinusculo = nome.toLowerCase();
          
          for (const palavra of palavrasProibidas) {
            if (nomeMinusculo.includes(palavra.toLowerCase())) {
              throw new Error('Nome do grupo contém conteúdo não permitido');
            }
          }
        }
        return true;
      }),
    
    body('descricao')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Descrição deve ter no máximo 500 caracteres'),
    
    body('materia')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Matéria deve ter entre 2 e 100 caracteres'),
    
    body('objetivo')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Objetivo deve ter entre 2 e 100 caracteres'),
    
    body('local')
      .isIn(['online', 'presencial', 'hibrido'])
      .withMessage('Local deve ser: online, presencial ou hibrido'),
    
    body('endereco')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Endereço deve ter no máximo 200 caracteres'),
    
    body('limite_participantes')
      .isInt({ min: 2, max: 40 })
      .withMessage('Limite de participantes deve ser entre 2 e 40'),
    
    body('convites')
      .optional()
      .isArray()
      .withMessage('Convites deve ser um array')
  ];

  // Criar novo grupo
  static async criar(req, res) {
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
      const dadosGrupo = req.body;
      const convites = req.body.convites || [];

      // Criar grupo
      const grupoId = await Grupo.criar(dadosGrupo, userId);

      // Processar convites se houver
      if (convites.length > 0) {
        await GroupController.processarConvites(grupoId, convites, userId);
      }

      // Buscar grupo criado com detalhes
      const grupoDetalhes = await Grupo.obterDetalhes(grupoId, userId);

      // Emitir evento via WebSocket
      const io = req.app.get('io');
      io.emit('novo-grupo', {
        grupo: grupoDetalhes,
        criador_id: userId
      });

      res.status(201).json({
        message: 'Grupo criado com sucesso!',
        grupo: grupoDetalhes
      });

    } catch (error) {
      console.error('Erro ao criar grupo:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Processar convites para o grupo
  static async processarConvites(grupoId, convites, criadorId) {
    const EmailService = require('../services/EmailService');
    const Usuario = require('../models/Usuario');
    
    for (const usuarioId of convites) {
      try {
        // Inserir convite
        await database.run(
          `INSERT INTO convites_grupo (id_grupo, id_usuario_convidado, id_usuario_convida)
           VALUES (?, ?, ?)`,
          [grupoId, usuarioId, criadorId]
        );

        // Criar notificação
        const grupo = await Grupo.buscarPorId(grupoId);
        const criador = await Usuario.buscarPorId(criadorId);
        
        await database.run(
          `INSERT INTO notificacoes (id_usuario, id_grupo, tipo_evento, titulo, conteudo)
           VALUES (?, ?, 'convite', ?, ?)`,
          [
            usuarioId,
            grupoId,
            'Convite para grupo',
            `${criador.nome_completo} convidou você para o grupo "${grupo.nome_grupo}"`
          ]
        );

        // Emitir notificação em tempo real
        const io = req.app.get('io');
        if (io) {
          io.to(`user-${usuarioId}`).emit('nova-notificacao', {
            tipo: 'convite',
            grupo_id: grupoId,
            grupo_nome: grupo.nome_grupo,
            criador_nome: criador.nome_completo
          });
        }

      } catch (error) {
        console.error(`Erro ao processar convite para usuário ${usuarioId}:`, error);
      }
    }
  }

  // Buscar grupos
  static async buscar(req, res) {
    try {
      const {
        q: termo,
        materia,
        objetivo,
        local,
        vagas_disponiveis,
        pagina = 1,
        limite = 20
      } = req.query;

      const offset = (pagina - 1) * limite;
      const userId = req.userId;

      const filtros = {
        termo,
        materia,
        objetivo,
        local,
        vagas_disponiveis: vagas_disponiveis === 'true',
        excluir_usuario_id: userId,
        excluir_solicitacoes_usuario_id: userId
      };

      const grupos = await Grupo.buscar(filtros, parseInt(limite), offset);

      res.json({
        grupos,
        pagina: parseInt(pagina),
        total_resultados: grupos.length
      });

    } catch (error) {
      console.error('Erro ao buscar grupos:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Obter detalhes de um grupo
  static async obterDetalhes(req, res) {
    try {
      const { id } = req.params;
      const userId = req.userId;

      const grupo = await Grupo.obterDetalhes(id, userId);

      if (!grupo) {
        return res.status(404).json({
          error: 'Grupo não encontrado'
        });
      }

      res.json({
        grupo
      });

    } catch (error) {
      console.error('Erro ao obter detalhes do grupo:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Solicitar entrada no grupo
  static async solicitarEntrada(req, res) {
    try {
      const { id } = req.params;
      const { mensagem } = req.body;
      const userId = req.userId;

      const solicitacaoId = await Grupo.solicitarEntrada(id, userId, mensagem);

      // Criar notificação para admins do grupo
      const admins = await database.all(
        `SELECT id_usuario FROM membros_grupo 
         WHERE id_grupo = ? AND papel = 'admin' AND status = 'ativo'`,
        [id]
      );

      // Buscar dados do usuário que está solicitando
      const Usuario = require('../models/Usuario');
      const usuario = await Usuario.buscarPorId(userId);
      const grupo = await Grupo.buscarPorId(id);

      for (const admin of admins) {
        await database.run(
          `INSERT INTO notificacoes (id_usuario, id_grupo, tipo_evento, titulo, conteudo)
           VALUES (?, ?, 'solicitacao', ?, ?)`,
          [
            admin.id_usuario,
            id,
            'Nova solicitação',
            `${usuario.nome_completo} solicitou entrada no grupo "${grupo.nome_grupo}"`
          ]
        );

        // Emitir notificação em tempo real
        const io = req.app.get('io');
        if (io) {
          io.to(`user-${admin.id_usuario}`).emit('nova-notificacao', {
            tipo: 'solicitacao',
            grupo_id: id,
            grupo_nome: grupo.nome_grupo,
            solicitante_nome: usuario.nome_completo,
            solicitacao_id: solicitacaoId
          });
        }
      }

      res.json({
        message: 'Solicitação enviada com sucesso!',
        solicitacao_id: solicitacaoId
      });

    } catch (error) {
      console.error('Erro ao solicitar entrada:', error);
      res.status(400).json({
        error: error.message
      });
    }
  }

  // Aprovar solicitação
  static async aprovarSolicitacao(req, res) {
    try {
      const { solicitacaoId } = req.params;
      const userId = req.userId;

      await Grupo.aprovarSolicitacao(solicitacaoId, userId);

      res.json({
        message: 'Solicitação aprovada com sucesso!'
      });

    } catch (error) {
      console.error('Erro ao aprovar solicitação:', error);
      res.status(400).json({
        error: error.message
      });
    }
  }

  // Rejeitar solicitação
  static async rejeitarSolicitacao(req, res) {
    try {
      const { solicitacaoId } = req.params;
      const userId = req.userId;

      await Grupo.rejeitarSolicitacao(solicitacaoId, userId);

      res.json({
        message: 'Solicitação rejeitada'
      });

    } catch (error) {
      console.error('Erro ao rejeitar solicitação:', error);
      res.status(400).json({
        error: error.message
      });
    }
  }

  // Listar solicitações pendentes
  static async listarSolicitacoes(req, res) {
    try {
      const { id } = req.params;
      const userId = req.userId;

      const solicitacoes = await Grupo.listarSolicitacoesPendentes(id, userId);

      res.json({
        solicitacoes
      });

    } catch (error) {
      console.error('Erro ao listar solicitações:', error);
      res.status(400).json({
        error: error.message
      });
    }
  }

  // Obter recomendações
  static async obterRecomendacoes(req, res) {
    try {
      const userId = req.userId;
      const { limite = 10 } = req.query;

      const recomendacoes = await Grupo.obterRecomendacoes(userId, parseInt(limite));

      res.json({
        recomendacoes
      });

    } catch (error) {
      console.error('Erro ao obter recomendações:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Ocultar recomendação
  static async ocultarRecomendacao(req, res) {
    try {
      const { id } = req.params;
      const userId = req.userId;

      await Grupo.ocultarRecomendacao(userId, id);

      res.json({
        message: 'Recomendação ocultada'
      });

    } catch (error) {
      console.error('Erro ao ocultar recomendação:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }
}

module.exports = GroupController;