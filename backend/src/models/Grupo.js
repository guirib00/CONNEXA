const database = require('../database/database');

class Grupo {
  constructor(data) {
    this.id = data.id;
    this.nome_grupo = data.nome_grupo;
    this.descricao = data.descricao;
    this.materia = data.materia;
    this.objetivo = data.objetivo;
    this.local = data.local;
    this.endereco = data.endereco;
    this.limite_participantes = data.limite_participantes;
    this.participantes_atual = data.participantes_atual;
    this.id_criador = data.id_criador;
    this.status = data.status;
    this.configuracoes = data.configuracoes ? JSON.parse(data.configuracoes) : {};
    this.data_criacao = data.data_criacao;
    this.data_atualizacao = data.data_atualizacao;
  }

  // Criar um novo grupo
  static async criar(dadosGrupo, idCriador) {
    const {
      nome_grupo,
      descricao,
      materia,
      objetivo,
      local,
      endereco,
      limite_participantes = 40,
      configuracoes = {}
    } = dadosGrupo;

    try {
      // Inserir grupo
      const result = await database.run(
        `INSERT INTO grupos (
          nome_grupo, descricao, materia, objetivo, local, endereco,
          limite_participantes, id_criador, configuracoes, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          nome_grupo,
          descricao,
          materia,
          objetivo,
          local,
          endereco,
          limite_participantes,
          idCriador,
          JSON.stringify(configuracoes),
          'ativo'
        ]
      );

      const grupoId = result.id;

      // Adicionar criador como primeiro membro (admin)
      await database.run(
        `INSERT INTO membros_grupo (id_grupo, id_usuario, papel)
         VALUES (?, ?, 'admin')`,
        [grupoId, idCriador]
      );

      return grupoId;
    } catch (error) {
      console.error('Erro ao criar grupo:', error);
      throw error;
    }
  }

  // Buscar grupo por ID
  static async buscarPorId(id) {
    const row = await database.get(
      'SELECT * FROM grupos WHERE id = ? AND status = "ativo"',
      [id]
    );
    
    return row ? new Grupo(row) : null;
  }

  // Buscar grupos com filtros
  static async buscar(filtros = {}, limite = 20, offset = 0) {
    let sql = `
      SELECT g.*, 
             u.nome_completo as nome_criador,
             u.curso as curso_criador
      FROM grupos g
      JOIN usuarios u ON g.id_criador = u.id
      WHERE g.status = 'ativo'
    `;
    
    const params = [];

    // Aplicar filtros
    if (filtros.termo) {
      sql += ' AND (g.nome_grupo LIKE ? OR g.materia LIKE ? OR g.descricao LIKE ?)';
      const termoBusca = `%${filtros.termo}%`;
      params.push(termoBusca, termoBusca, termoBusca);
    }

    if (filtros.materia) {
      sql += ' AND g.materia LIKE ?';
      params.push(`%${filtros.materia}%`);
    }

    if (filtros.objetivo) {
      sql += ' AND g.objetivo = ?';
      params.push(filtros.objetivo);
    }

    if (filtros.local) {
      sql += ' AND g.local = ?';
      params.push(filtros.local);
    }

    if (filtros.vagas_disponiveis) {
      sql += ' AND g.participantes_atual < g.limite_participantes';
    }

    // Excluir grupos que o usuário já participa
    if (filtros.excluir_usuario_id) {
      sql += ` AND g.id NOT IN (
        SELECT id_grupo FROM membros_grupo 
        WHERE id_usuario = ? AND status = 'ativo'
      )`;
      params.push(filtros.excluir_usuario_id);
    }

    // Excluir grupos com solicitações pendentes do usuário
    if (filtros.excluir_solicitacoes_usuario_id) {
      sql += ` AND g.id NOT IN (
        SELECT id_grupo FROM solicitacoes_grupo 
        WHERE id_usuario_solicitante = ? AND status_solicitacao = 'pendente'
      )`;
      params.push(filtros.excluir_solicitacoes_usuario_id);
    }

    sql += ' ORDER BY g.data_criacao DESC LIMIT ? OFFSET ?';
    params.push(limite, offset);

    const rows = await database.all(sql, params);
    
    return rows.map(row => ({
      ...new Grupo(row),
      nome_criador: row.nome_criador,
      curso_criador: row.curso_criador
    }));
  }

  // Obter detalhes completos do grupo
  static async obterDetalhes(id, usuarioId = null) {
    const grupo = await Grupo.buscarPorId(id);
    if (!grupo) return null;

    // Buscar membros do grupo
    const membros = await database.all(
      `SELECT 
         u.id, u.nome_completo, u.curso, u.semestre,
         mg.papel, mg.data_entrada
       FROM membros_grupo mg
       JOIN usuarios u ON mg.id_usuario = u.id
       WHERE mg.id_grupo = ? AND mg.status = 'ativo'
       ORDER BY mg.papel DESC, mg.data_entrada ASC`,
      [id]
    );

    // Buscar informações do criador
    const criador = await database.get(
      'SELECT nome_completo, curso FROM usuarios WHERE id = ?',
      [grupo.id_criador]
    );

    // Verificar se o usuário atual é membro
    let statusUsuario = null;
    if (usuarioId) {
      const membro = await database.get(
        'SELECT papel FROM membros_grupo WHERE id_grupo = ? AND id_usuario = ? AND status = "ativo"',
        [id, usuarioId]
      );
      
      if (membro) {
        statusUsuario = 'membro';
      } else {
        // Verificar se tem solicitação pendente
        const solicitacao = await database.get(
          'SELECT status_solicitacao FROM solicitacoes_grupo WHERE id_grupo = ? AND id_usuario_solicitante = ?',
          [id, usuarioId]
        );
        
        if (solicitacao) {
          statusUsuario = solicitacao.status_solicitacao;
        }
      }
    }

    return {
      ...grupo,
      criador: criador,
      membros: membros,
      status_usuario: statusUsuario
    };
  }

  // Solicitar entrada no grupo
  static async solicitarEntrada(grupoId, usuarioId, mensagem = '') {
    // Verificar se o grupo existe e tem vagas
    const grupo = await Grupo.buscarPorId(grupoId);
    if (!grupo) {
      throw new Error('Grupo não encontrado');
    }

    if (grupo.participantes_atual >= grupo.limite_participantes) {
      throw new Error('Grupo lotado');
    }

    // Verificar se já é membro
    const membroExistente = await database.get(
      'SELECT id FROM membros_grupo WHERE id_grupo = ? AND id_usuario = ?',
      [grupoId, usuarioId]
    );

    if (membroExistente) {
      throw new Error('Você já é membro deste grupo');
    }

    // Verificar se já tem solicitação pendente
    const solicitacaoExistente = await database.get(
      'SELECT id FROM solicitacoes_grupo WHERE id_grupo = ? AND id_usuario_solicitante = ? AND status_solicitacao = "pendente"',
      [grupoId, usuarioId]
    );

    if (solicitacaoExistente) {
      throw new Error('Você já tem uma solicitação pendente para este grupo');
    }

    // Criar solicitação
    const result = await database.run(
      `INSERT INTO solicitacoes_grupo (id_grupo, id_usuario_solicitante, mensagem)
       VALUES (?, ?, ?)`,
      [grupoId, usuarioId, mensagem]
    );

    return result.id;
  }

  // Aprovar solicitação de entrada
  static async aprovarSolicitacao(solicitacaoId, avaliadorId) {
    // Buscar solicitação
    const solicitacao = await database.get(
      'SELECT * FROM solicitacoes_grupo WHERE id = ? AND status_solicitacao = "pendente"',
      [solicitacaoId]
    );

    if (!solicitacao) {
      throw new Error('Solicitação não encontrada');
    }

    // Verificar se o avaliador é admin do grupo
    const isAdmin = await database.get(
      'SELECT id FROM membros_grupo WHERE id_grupo = ? AND id_usuario = ? AND papel = "admin" AND status = "ativo"',
      [solicitacao.id_grupo, avaliadorId]
    );

    if (!isAdmin) {
      throw new Error('Apenas administradores podem aprovar solicitações');
    }

    // Verificar se ainda há vagas
    const grupo = await Grupo.buscarPorId(solicitacao.id_grupo);
    if (grupo.participantes_atual >= grupo.limite_participantes) {
      throw new Error('Grupo lotado');
    }

    try {
      // Aprovar solicitação
      await database.run(
        `UPDATE solicitacoes_grupo 
         SET status_solicitacao = 'aprovada', 
             data_resposta = CURRENT_TIMESTAMP,
             id_usuario_avaliador = ?
         WHERE id = ?`,
        [avaliadorId, solicitacaoId]
      );

      // Adicionar como membro
      await database.run(
        `INSERT INTO membros_grupo (id_grupo, id_usuario, papel)
         VALUES (?, ?, 'membro')`,
        [solicitacao.id_grupo, solicitacao.id_usuario_solicitante]
      );

      // Atualizar contador de participantes
      await database.run(
        `UPDATE grupos 
         SET participantes_atual = participantes_atual + 1,
             data_atualizacao = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [solicitacao.id_grupo]
      );

      return true;
    } catch (error) {
      console.error('Erro ao aprovar solicitação:', error);
      throw error;
    }
  }

  // Rejeitar solicitação de entrada
  static async rejeitarSolicitacao(solicitacaoId, avaliadorId) {
    const solicitacao = await database.get(
      'SELECT * FROM solicitacoes_grupo WHERE id = ? AND status_solicitacao = "pendente"',
      [solicitacaoId]
    );

    if (!solicitacao) {
      throw new Error('Solicitação não encontrada');
    }

    const isAdmin = await database.get(
      'SELECT id FROM membros_grupo WHERE id_grupo = ? AND id_usuario = ? AND papel = "admin" AND status = "ativo"',
      [solicitacao.id_grupo, avaliadorId]
    );

    if (!isAdmin) {
      throw new Error('Apenas administradores podem rejeitar solicitações');
    }

    await database.run(
      `UPDATE solicitacoes_grupo 
       SET status_solicitacao = 'rejeitada', 
           data_resposta = CURRENT_TIMESTAMP,
           id_usuario_avaliador = ?
       WHERE id = ?`,
      [avaliadorId, solicitacaoId]
    );

    return true;
  }

  // Listar solicitações pendentes de um grupo
  static async listarSolicitacoesPendentes(grupoId, adminId) {
    // Verificar se é admin
    const isAdmin = await database.get(
      'SELECT id FROM membros_grupo WHERE id_grupo = ? AND id_usuario = ? AND papel = "admin" AND status = "ativo"',
      [grupoId, adminId]
    );

    if (!isAdmin) {
      throw new Error('Apenas administradores podem ver solicitações');
    }

    const solicitacoes = await database.all(
      `SELECT 
         sg.id, sg.mensagem, sg.data_solicitacao,
         u.id as usuario_id, u.nome_completo, u.curso, u.semestre
       FROM solicitacoes_grupo sg
       JOIN usuarios u ON sg.id_usuario_solicitante = u.id
       WHERE sg.id_grupo = ? AND sg.status_solicitacao = 'pendente'
       ORDER BY sg.data_solicitacao ASC`,
      [grupoId]
    );

    return solicitacoes;
  }

  // Obter recomendações de grupos para um usuário
  static async obterRecomendacoes(usuarioId, limite = 10) {
    const usuario = await database.get(
      'SELECT materias, curso FROM usuarios WHERE id = ?',
      [usuarioId]
    );

    if (!usuario || !usuario.materias) {
      return [];
    }

    const materias = JSON.parse(usuario.materias);
    
    if (materias.length === 0) {
      return [];
    }

    // Buscar grupos das matérias do usuário
    const materiasPlaceholders = materias.map(() => '?').join(',');
    
    const grupos = await database.all(
      `SELECT g.*, u.nome_completo as nome_criador
       FROM grupos g
       JOIN usuarios u ON g.id_criador = u.id
       WHERE g.status = 'ativo'
         AND g.participantes_atual < g.limite_participantes
         AND g.materia IN (${materiasPlaceholders})
         AND g.id NOT IN (
           SELECT id_grupo FROM membros_grupo WHERE id_usuario = ? AND status = 'ativo'
         )
         AND g.id NOT IN (
           SELECT id_grupo FROM recomendacoes_ocultadas WHERE id_usuario = ?
         )
         AND g.id NOT IN (
           SELECT id_grupo FROM solicitacoes_grupo WHERE id_usuario_solicitante = ? AND status_solicitacao = 'pendente'
         )
       ORDER BY g.data_criacao DESC
       LIMIT ?`,
      [...materias, usuarioId, usuarioId, usuarioId, limite]
    );

    return grupos.map(row => ({
      ...new Grupo(row),
      nome_criador: row.nome_criador
    }));
  }

  // Ocultar recomendação
  static async ocultarRecomendacao(usuarioId, grupoId) {
    await database.run(
      'INSERT OR IGNORE INTO recomendacoes_ocultadas (id_usuario, id_grupo) VALUES (?, ?)',
      [usuarioId, grupoId]
    );
  }
}

module.exports = Grupo;