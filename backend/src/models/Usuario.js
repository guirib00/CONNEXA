const database = require('../database/database');

class Usuario {
  constructor(data) {
    this.id = data.id;
    this.nome = data.nome_completo || data.nome;
    this.email = data.email_institucional || data.email;
    this.curso = data.curso;
    this.semestre = data.semestre;
    this.senha_hash = data.senha_hash;
    this.materias = data.materias ? JSON.parse(data.materias) : [];
    this.status = data.status;
    this.email_verificado = data.email_verificado;
    this.token_verificacao = data.token_verificacao;
    this.data_criacao = data.data_criacao;
    this.data_atualizacao = data.data_atualizacao;
  }

  // Criar um novo usuário
  static async criar(dadosUsuario) {
    const {
      nome,
      email,
      curso,
      semestre,
      senha_hash,
      materias = [],
      token_verificacao
    } = dadosUsuario;

    const result = await database.run(
      `INSERT INTO usuarios (
        nome_completo, email_institucional, curso, semestre, 
        senha_hash, materias, token_verificacao
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        nome,
        email,
        curso,
        semestre,
        senha_hash,
        JSON.stringify(materias),
        token_verificacao
      ]
    );

    return result.id;
  }

  // Buscar usuário por email
  static async buscarPorEmail(email) {
    const row = await database.get(
      'SELECT * FROM usuarios WHERE email_institucional = ?',
      [email]
    );
    
    return row ? new Usuario(row) : null;
  }

  // Buscar usuário por ID
  static async buscarPorId(id) {
    const row = await database.get(
      'SELECT * FROM usuarios WHERE id = ?',
      [id]
    );
    
    return row ? new Usuario(row) : null;
  }

  // Buscar usuário por token de verificação
  static async buscarPorTokenVerificacao(token) {
    const row = await database.get(
      'SELECT * FROM usuarios WHERE token_verificacao = ?',
      [token]
    );
    
    return row ? new Usuario(row) : null;
  }

  // Verificar email do usuário
  static async verificarEmail(id) {
    await database.run(
      `UPDATE usuarios 
       SET email_verificado = TRUE, 
           token_verificacao = NULL, 
           status = 'ativo',
           data_atualizacao = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [id]
    );
  }

  // Atualizar perfil do usuário
  static async atualizarPerfil(id, dados) {
    const campos = [];
    const valores = [];

    if (dados.nome_completo) {
      campos.push('nome_completo = ?');
      valores.push(dados.nome_completo);
    }
    if (dados.curso) {
      campos.push('curso = ?');
      valores.push(dados.curso);
    }
    if (dados.semestre) {
      campos.push('semestre = ?');
      valores.push(dados.semestre);
    }
    if (dados.materias) {
      campos.push('materias = ?');
      valores.push(JSON.stringify(dados.materias));
    }

    if (campos.length === 0) {
      throw new Error('Nenhum campo para atualizar');
    }

    campos.push('data_atualizacao = CURRENT_TIMESTAMP');
    valores.push(id);

    const sql = `UPDATE usuarios SET ${campos.join(', ')} WHERE id = ?`;
    
    return await database.run(sql, valores);
  }

  // Buscar usuários para autocomplete (convites)
  static async buscarParaConvite(termo, usuarioAtualId, limite = 10) {
    const rows = await database.all(
      `SELECT id, nome_completo, email_institucional, curso 
       FROM usuarios 
       WHERE (nome_completo LIKE ? OR email_institucional LIKE ?)
         AND id != ?
         AND status = 'ativo'
         AND email_verificado = TRUE
       ORDER BY nome_completo
       LIMIT ?`,
      [`%${termo}%`, `%${termo}%`, usuarioAtualId, limite]
    );

    return rows.map(row => ({
      id: row.id,
      nome: row.nome_completo,
      email: row.email_institucional,
      curso: row.curso
    }));
  }

  // Contar total de usuários
  static async contarTotal() {
    const row = await database.get('SELECT COUNT(*) as total FROM usuarios');
    return row.total;
  }

  // Buscar usuários por matéria (para recomendações)
  static async buscarPorMateria(materia, excluirIds = [], limite = 20) {
    const placeholders = excluirIds.map(() => '?').join(',');
    const whereClause = excluirIds.length > 0 ? `AND id NOT IN (${placeholders})` : '';
    
    const rows = await database.all(
      `SELECT id, nome_completo, email_institucional, curso, materias
       FROM usuarios 
       WHERE materias LIKE ? 
         AND status = 'ativo'
         AND email_verificado = TRUE
         ${whereClause}
       LIMIT ?`,
      [`%"${materia}"%`, ...excluirIds, limite]
    );

    return rows.map(row => new Usuario(row));
  }

  // Converter para JSON (sem dados sensíveis)
  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      email: this.email,
      curso: this.curso,
      semestre: this.semestre,
      materias: this.materias,
      status: this.status,
      email_verificado: this.email_verificado,
      data_criacao: this.data_criacao,
      data_atualizacao: this.data_atualizacao
    };
  }
}

module.exports = Usuario;