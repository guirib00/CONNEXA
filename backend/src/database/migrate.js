const database = require('./database');

const createTables = async () => {
  try {
    await database.connect();

    // Tabela de usuários
    await database.run(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome_completo TEXT NOT NULL,
        email_institucional TEXT UNIQUE NOT NULL,
        curso TEXT NOT NULL,
        semestre TEXT NOT NULL,
        senha_hash TEXT NOT NULL,
        materias TEXT, -- JSON array das matérias que cursa
        status TEXT DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo', 'pendente')),
        email_verificado BOOLEAN DEFAULT FALSE,
        token_verificacao TEXT,
        data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
        data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabela de grupos de estudo
    await database.run(`
      CREATE TABLE IF NOT EXISTS grupos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome_grupo TEXT NOT NULL,
        descricao TEXT,
        materia TEXT NOT NULL,
        objetivo TEXT NOT NULL, -- ex: 'prova', 'projeto', 'trabalho'
        local TEXT NOT NULL CHECK (local IN ('online', 'presencial', 'hibrido')),
        endereco TEXT, -- caso seja presencial
        limite_participantes INTEGER NOT NULL DEFAULT 40,
        participantes_atual INTEGER DEFAULT 1,
        id_criador INTEGER NOT NULL,
        status TEXT DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo', 'completo')),
        configuracoes TEXT, -- JSON para configurações específicas do grupo
        data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
        data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_criador) REFERENCES usuarios (id) ON DELETE CASCADE
      )
    `);

    // Tabela de membros dos grupos
    await database.run(`
      CREATE TABLE IF NOT EXISTS membros_grupo (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_grupo INTEGER NOT NULL,
        id_usuario INTEGER NOT NULL,
        papel TEXT DEFAULT 'membro' CHECK (papel IN ('admin', 'moderador', 'membro')),
        status TEXT DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo')),
        data_entrada DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_grupo) REFERENCES grupos (id) ON DELETE CASCADE,
        FOREIGN KEY (id_usuario) REFERENCES usuarios (id) ON DELETE CASCADE,
        UNIQUE(id_grupo, id_usuario)
      )
    `);

    // Tabela de convites para grupos
    await database.run(`
      CREATE TABLE IF NOT EXISTS convites_grupo (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_grupo INTEGER NOT NULL,
        id_usuario_convidado INTEGER NOT NULL,
        id_usuario_convida INTEGER NOT NULL,
        status_convite TEXT DEFAULT 'pendente' CHECK (status_convite IN ('pendente', 'aceito', 'rejeitado', 'expirado')),
        mensagem TEXT,
        data_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
        data_resposta DATETIME,
        FOREIGN KEY (id_grupo) REFERENCES grupos (id) ON DELETE CASCADE,
        FOREIGN KEY (id_usuario_convidado) REFERENCES usuarios (id) ON DELETE CASCADE,
        FOREIGN KEY (id_usuario_convida) REFERENCES usuarios (id) ON DELETE CASCADE
      )
    `);

    // Tabela de solicitações de entrada em grupo
    await database.run(`
      CREATE TABLE IF NOT EXISTS solicitacoes_grupo (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_grupo INTEGER NOT NULL,
        id_usuario_solicitante INTEGER NOT NULL,
        status_solicitacao TEXT DEFAULT 'pendente' CHECK (status_solicitacao IN ('pendente', 'aprovada', 'rejeitada')),
        mensagem TEXT,
        data_solicitacao DATETIME DEFAULT CURRENT_TIMESTAMP,
        data_resposta DATETIME,
        id_usuario_avaliador INTEGER,
        FOREIGN KEY (id_grupo) REFERENCES grupos (id) ON DELETE CASCADE,
        FOREIGN KEY (id_usuario_solicitante) REFERENCES usuarios (id) ON DELETE CASCADE,
        FOREIGN KEY (id_usuario_avaliador) REFERENCES usuarios (id) ON DELETE SET NULL,
        UNIQUE(id_grupo, id_usuario_solicitante)
      )
    `);

    // Tabela de notificações
    await database.run(`
      CREATE TABLE IF NOT EXISTS notificacoes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_usuario INTEGER NOT NULL,
        id_grupo INTEGER,
        tipo_evento TEXT NOT NULL, -- 'convite', 'solicitacao', 'mensagem', 'entrada_aprovada', etc.
        titulo TEXT NOT NULL,
        conteudo TEXT NOT NULL,
        status_leitura BOOLEAN DEFAULT FALSE,
        dados_extras TEXT, -- JSON para dados específicos da notificação
        data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_usuario) REFERENCES usuarios (id) ON DELETE CASCADE,
        FOREIGN KEY (id_grupo) REFERENCES grupos (id) ON DELETE SET NULL
      )
    `);

    // Tabela de recomendações ocultadas
    await database.run(`
      CREATE TABLE IF NOT EXISTS recomendacoes_ocultadas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_usuario INTEGER NOT NULL,
        id_grupo INTEGER NOT NULL,
        data_ocultacao DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_usuario) REFERENCES usuarios (id) ON DELETE CASCADE,
        FOREIGN KEY (id_grupo) REFERENCES grupos (id) ON DELETE CASCADE,
        UNIQUE(id_usuario, id_grupo)
      )
    `);

    // Tabela de mensagens (para chat futuro)
    await database.run(`
      CREATE TABLE IF NOT EXISTS mensagens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_grupo INTEGER NOT NULL,
        id_usuario INTEGER NOT NULL,
        conteudo TEXT NOT NULL,
        tipo TEXT DEFAULT 'texto' CHECK (tipo IN ('texto', 'arquivo', 'imagem', 'sistema')),
        dados_arquivo TEXT, -- JSON para informações de arquivo
        data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
        editado BOOLEAN DEFAULT FALSE,
        data_edicao DATETIME,
        FOREIGN KEY (id_grupo) REFERENCES grupos (id) ON DELETE CASCADE,
        FOREIGN KEY (id_usuario) REFERENCES usuarios (id) ON DELETE CASCADE
      )
    `);

    // Tabela de configurações do sistema
    await database.run(`
      CREATE TABLE IF NOT EXISTS configuracoes_sistema (
        chave TEXT PRIMARY KEY,
        valor TEXT NOT NULL,
        descricao TEXT,
        data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ Todas as tabelas foram criadas com sucesso!');

    // Inserir configurações padrão do sistema
    await inserirConfiguracoesPadrao();

  } catch (error) {
    console.error('❌ Erro ao criar tabelas:', error);
    throw error;
  }
};

const inserirConfiguracoesPadrao = async () => {
  const configuracoes = [
    {
      chave: 'dominios_permitidos',
      valor: JSON.stringify(['fatec.sp.gov.br', 'usp.br', 'unicamp.br', 'unesp.br', 'puc-sp.br', 'mackenzie.br']),
      descricao: 'Lista de domínios de email institucional permitidos'
    },
    {
      chave: 'palavras_proibidas',
      valor: JSON.stringify(['nazi', 'hitler', 'racista', 'xenofobia', 'homofobia']),
      descricao: 'Lista de palavras proibidas em nomes de grupos'
    },
    {
      chave: 'limite_max_participantes',
      valor: '40',
      descricao: 'Número máximo de participantes por grupo'
    },
    {
      chave: 'versao_app',
      valor: '1.0.0',
      descricao: 'Versão atual da aplicação'
    }
  ];

  for (const config of configuracoes) {
    try {
      await database.run(
        'INSERT OR IGNORE INTO configuracoes_sistema (chave, valor, descricao) VALUES (?, ?, ?)',
        [config.chave, config.valor, config.descricao]
      );
    } catch (error) {
      console.log(`Configuração ${config.chave} já existe.`);
    }
  }
};

// Indexes para melhorar performance
const createIndexes = async () => {
  try {
    await database.run('CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email_institucional)');
    await database.run('CREATE INDEX IF NOT EXISTS idx_grupos_materia ON grupos(materia)');
    await database.run('CREATE INDEX IF NOT EXISTS idx_grupos_status ON grupos(status)');
    await database.run('CREATE INDEX IF NOT EXISTS idx_membros_grupo ON membros_grupo(id_grupo)');
    await database.run('CREATE INDEX IF NOT EXISTS idx_membros_usuario ON membros_grupo(id_usuario)');
    await database.run('CREATE INDEX IF NOT EXISTS idx_notificacoes_usuario ON notificacoes(id_usuario)');
    await database.run('CREATE INDEX IF NOT EXISTS idx_notificacoes_leitura ON notificacoes(status_leitura)');
    
    console.log('✅ Índices criados com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao criar índices:', error);
  }
};

const initializeDatabase = async () => {
  try {
    await createTables();
    await createIndexes();
    console.log('🎉 Banco de dados inicializado com sucesso!');
  } catch (error) {
    console.error('💥 Erro ao inicializar banco de dados:', error);
    throw error;
  }
};

module.exports = {
  initializeDatabase,
  createTables,
  createIndexes
};

// Executar migrações se este arquivo for executado diretamente
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('Migrações executadas com sucesso!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Erro ao executar migrações:', error);
      process.exit(1);
    });
}