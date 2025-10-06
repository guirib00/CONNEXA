const database = require('../database/database');

class NotificationController {
  // Listar notificações do usuário
  static async listar(req, res) {
    try {
      const userId = req.userId;
      const { 
        limite = 20, 
        pagina = 1, 
        nao_lidas = false 
      } = req.query;

      const offset = (pagina - 1) * limite;
      let whereClause = 'WHERE n.id_usuario = ?';
      const params = [userId];

      if (nao_lidas === 'true') {
        whereClause += ' AND n.status_leitura = FALSE';
      }

      const notificacoes = await database.all(
        `SELECT 
           n.id,
           n.tipo_evento,
           n.titulo,
           n.conteudo,
           n.status_leitura,
           n.dados_extras,
           n.data_criacao,
           g.id as grupo_id,
           g.nome_grupo,
           g.materia
         FROM notificacoes n
         LEFT JOIN grupos g ON n.id_grupo = g.id
         ${whereClause}
         ORDER BY n.data_criacao DESC
         LIMIT ? OFFSET ?`,
        [...params, parseInt(limite), offset]
      );

      // Contar total de notificações não lidas
      const totalNaoLidas = await database.get(
        'SELECT COUNT(*) as total FROM notificacoes WHERE id_usuario = ? AND status_leitura = FALSE',
        [userId]
      );

      res.json({
        notificacoes: notificacoes.map(n => ({
          id: n.id,
          tipo: n.tipo_evento,
          titulo: n.titulo,
          conteudo: n.conteudo,
          lida: n.status_leitura,
          data_criacao: n.data_criacao,
          grupo: n.grupo_id ? {
            id: n.grupo_id,
            nome: n.nome_grupo,
            materia: n.materia
          } : null,
          dados_extras: n.dados_extras ? JSON.parse(n.dados_extras) : null
        })),
        total_nao_lidas: totalNaoLidas.total,
        pagina: parseInt(pagina)
      });

    } catch (error) {
      console.error('Erro ao listar notificações:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Marcar notificação como lida
  static async marcarComoLida(req, res) {
    try {
      const { id } = req.params;
      const userId = req.userId;

      const result = await database.run(
        `UPDATE notificacoes 
         SET status_leitura = TRUE 
         WHERE id = ? AND id_usuario = ?`,
        [id, userId]
      );

      if (result.changes === 0) {
        return res.status(404).json({
          error: 'Notificação não encontrada'
        });
      }

      res.json({
        message: 'Notificação marcada como lida'
      });

    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Marcar todas as notificações como lidas
  static async marcarTodasComoLidas(req, res) {
    try {
      const userId = req.userId;

      await database.run(
        'UPDATE notificacoes SET status_leitura = TRUE WHERE id_usuario = ?',
        [userId]
      );

      res.json({
        message: 'Todas as notificações foram marcadas como lidas'
      });

    } catch (error) {
      console.error('Erro ao marcar todas notificações como lidas:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Excluir notificação
  static async excluir(req, res) {
    try {
      const { id } = req.params;
      const userId = req.userId;

      const result = await database.run(
        'DELETE FROM notificacoes WHERE id = ? AND id_usuario = ?',
        [id, userId]
      );

      if (result.changes === 0) {
        return res.status(404).json({
          error: 'Notificação não encontrada'
        });
      }

      res.json({
        message: 'Notificação excluída'
      });

    } catch (error) {
      console.error('Erro ao excluir notificação:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Obter contadores de notificações
  static async obterContadores(req, res) {
    try {
      const userId = req.userId;

      const [totalNaoLidas, totalConvites, totalSolicitacoes] = await Promise.all([
        // Total não lidas
        database.get(
          'SELECT COUNT(*) as total FROM notificacoes WHERE id_usuario = ? AND status_leitura = FALSE',
          [userId]
        ),
        // Convites pendentes
        database.get(
          'SELECT COUNT(*) as total FROM convites_grupo WHERE id_usuario_convidado = ? AND status_convite = "pendente"',
          [userId]
        ),
        // Solicitações para grupos que administra
        database.get(
          `SELECT COUNT(*) as total FROM solicitacoes_grupo sg
           JOIN membros_grupo mg ON sg.id_grupo = mg.id_grupo
           WHERE mg.id_usuario = ? AND mg.papel = 'admin' AND sg.status_solicitacao = 'pendente'`,
          [userId]
        )
      ]);

      res.json({
        contadores: {
          total_nao_lidas: totalNaoLidas.total,
          convites_pendentes: totalConvites.total,
          solicitacoes_pendentes: totalSolicitacoes.total
        }
      });

    } catch (error) {
      console.error('Erro ao obter contadores:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Listar convites pendentes
  static async listarConvites(req, res) {
    try {
      const userId = req.userId;

      const convites = await database.all(
        `SELECT 
           cg.id,
           cg.mensagem,
           cg.data_envio,
           g.id as grupo_id,
           g.nome_grupo,
           g.materia,
           g.objetivo,
           g.local,
           g.participantes_atual,
           g.limite_participantes,
           u.nome_completo as nome_convida
         FROM convites_grupo cg
         JOIN grupos g ON cg.id_grupo = g.id
         JOIN usuarios u ON cg.id_usuario_convida = u.id
         WHERE cg.id_usuario_convidado = ? 
           AND cg.status_convite = 'pendente'
           AND g.status = 'ativo'
         ORDER BY cg.data_envio DESC`,
        [userId]
      );

      res.json({
        convites: convites.map(c => ({
          id: c.id,
          mensagem: c.mensagem,
          data_envio: c.data_envio,
          grupo: {
            id: c.grupo_id,
            nome: c.nome_grupo,
            materia: c.materia,
            objetivo: c.objetivo,
            local: c.local,
            participantes: `${c.participantes_atual}/${c.limite_participantes}`
          },
          convidado_por: c.nome_convida
        }))
      });

    } catch (error) {
      console.error('Erro ao listar convites:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Aceitar convite
  static async aceitarConvite(req, res) {
    try {
      const { conviteId } = req.params;
      const userId = req.userId;

      // Buscar convite
      const convite = await database.get(
        `SELECT cg.*, g.limite_participantes, g.participantes_atual
         FROM convites_grupo cg
         JOIN grupos g ON cg.id_grupo = g.id
         WHERE cg.id = ? AND cg.id_usuario_convidado = ? AND cg.status_convite = 'pendente'`,
        [conviteId, userId]
      );

      if (!convite) {
        return res.status(404).json({
          error: 'Convite não encontrado'
        });
      }

      // Verificar se ainda há vagas
      if (convite.participantes_atual >= convite.limite_participantes) {
        return res.status(400).json({
          error: 'Grupo lotado'
        });
      }

      // Verificar se já é membro
      const membroExistente = await database.get(
        'SELECT id FROM membros_grupo WHERE id_grupo = ? AND id_usuario = ?',
        [convite.id_grupo, userId]
      );

      if (membroExistente) {
        return res.status(400).json({
          error: 'Você já é membro deste grupo'
        });
      }

      try {
        // Aceitar convite
        await database.run(
          `UPDATE convites_grupo 
           SET status_convite = 'aceito', data_resposta = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [conviteId]
        );

        // Adicionar como membro
        await database.run(
          `INSERT INTO membros_grupo (id_grupo, id_usuario, papel)
           VALUES (?, ?, 'membro')`,
          [convite.id_grupo, userId]
        );

        // Atualizar contador de participantes
        await database.run(
          `UPDATE grupos 
           SET participantes_atual = participantes_atual + 1,
               data_atualizacao = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [convite.id_grupo]
        );

        res.json({
          message: 'Convite aceito com sucesso!'
        });

      } catch (error) {
        console.error('Erro na transação de aceitar convite:', error);
        throw error;
      }

    } catch (error) {
      console.error('Erro ao aceitar convite:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Recusar convite
  static async recusarConvite(req, res) {
    try {
      const { conviteId } = req.params;
      const userId = req.userId;

      const result = await database.run(
        `UPDATE convites_grupo 
         SET status_convite = 'rejeitado', data_resposta = CURRENT_TIMESTAMP
         WHERE id = ? AND id_usuario_convidado = ? AND status_convite = 'pendente'`,
        [conviteId, userId]
      );

      if (result.changes === 0) {
        return res.status(404).json({
          error: 'Convite não encontrado'
        });
      }

      res.json({
        message: 'Convite recusado'
      });

    } catch (error) {
      console.error('Erro ao recusar convite:', error);
      res.status(500).json({
        error: 'Erro interno do servidor'
      });
    }
  }

  // Criar notificação (método utilitário)
  static async criarNotificacao(dados) {
    try {
      const {
        id_usuario,
        id_grupo = null,
        tipo_evento,
        titulo,
        conteudo,
        dados_extras = null
      } = dados;

      await database.run(
        `INSERT INTO notificacoes (
          id_usuario, id_grupo, tipo_evento, titulo, conteudo, dados_extras
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          id_usuario,
          id_grupo,
          tipo_evento,
          titulo,
          conteudo,
          dados_extras ? JSON.stringify(dados_extras) : null
        ]
      );

      return true;
    } catch (error) {
      console.error('Erro ao criar notificação:', error);
      return false;
    }
  }
}

module.exports = NotificationController;