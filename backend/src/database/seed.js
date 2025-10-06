const bcrypt = require('bcryptjs');
const db = require('./database');

async function createSampleData() {
  console.log('🌱 Criando dados de exemplo...');

  try {
    // Criar usuários de exemplo
    const hashedPassword = await bcrypt.hash('123456', 12);
    
    const usuarios = [
      {
        nome: 'João Silva',
        email: 'joao.silva@fatec.sp.gov.br',
        password: hashedPassword,
        curso: 'Análise e Desenvolvimento de Sistemas',
        semestre: '4º',
        email_verificado: 1
      },
      {
        nome: 'Maria Santos',
        email: 'maria.santos@fatec.sp.gov.br',
        password: hashedPassword,
        curso: 'Análise e Desenvolvimento de Sistemas',
        semestre: '4º',
        email_verificado: 1
      },
      {
        nome: 'Pedro Oliveira',
        email: 'pedro.oliveira@fatec.sp.gov.br',
        password: hashedPassword,
        curso: 'Desenvolvimento de Software Multiplataforma',
        semestre: '2º',
        email_verificado: 1
      },
      {
        nome: 'Ana Costa',
        email: 'ana.costa@fatec.sp.gov.br',
        password: hashedPassword,
        curso: 'Gestão da Tecnologia da Informação',
        semestre: '6º',
        email_verificado: 1
      }
    ];

    // Inserir usuários
    for (const usuario of usuarios) {
      const stmt = db.prepare(`
        INSERT INTO usuarios (nome, email, password, curso, semestre, email_verificado, data_criacao)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
      `);
      
      try {
        stmt.run(usuario.nome, usuario.email, usuario.password, usuario.curso, usuario.semestre, usuario.email_verificado);
        console.log(`✅ Usuário criado: ${usuario.nome}`);
      } catch (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          console.log(`⚠️  Usuário já existe: ${usuario.nome}`);
        } else {
          throw err;
        }
      }
    }

    // Buscar IDs dos usuários criados
    const user1 = db.prepare('SELECT id FROM usuarios WHERE email = ?').get('joao.silva@fatec.sp.gov.br');
    const user2 = db.prepare('SELECT id FROM usuarios WHERE email = ?').get('maria.santos@fatec.sp.gov.br');
    const user3 = db.prepare('SELECT id FROM usuarios WHERE email = ?').get('pedro.oliveira@fatec.sp.gov.br');
    const user4 = db.prepare('SELECT id FROM usuarios WHERE email = ?').get('ana.costa@fatec.sp.gov.br');

    // Criar grupos de exemplo
    const grupos = [
      {
        nome: 'Cálculo I - Preparação para P2',
        descricao: 'Grupo focado em resolver exercícios de cálculo diferencial e integral para a segunda prova.',
        materia: 'Cálculo I',
        curso: 'Análise e Desenvolvimento de Sistemas',
        tipo_encontro: 'presencial',
        localizacao: 'Biblioteca Central - Sala de Estudos',
        disponibilidade_horario: 'tarde',
        limite_membros: 8,
        nivel_dificuldade: 'intermediário',
        objetivos: 'Resolver listas de exercícios, tirar dúvidas sobre derivadas e integrais',
        criado_por: user1?.id
      },
      {
        nome: 'Programação Web - React.js',
        descricao: 'Estudo de React.js, hooks, context API e desenvolvimento de projetos práticos.',
        materia: 'Programação Web',
        curso: 'Desenvolvimento de Software Multiplataforma',
        tipo_encontro: 'online',
        localizacao: null,
        disponibilidade_horario: 'noite',
        limite_membros: 12,
        nivel_dificuldade: 'avançado',
        objetivos: 'Desenvolver projetos em React, estudar padrões de desenvolvimento',
        criado_por: user2?.id
      },
      {
        nome: 'Banco de Dados - SQL e NoSQL',
        descricao: 'Grupo para estudar modelagem de dados, SQL avançado e bancos NoSQL como MongoDB.',
        materia: 'Banco de Dados',
        curso: 'Análise e Desenvolvimento de Sistemas',
        tipo_encontro: 'híbrido',
        localizacao: 'Lab de Informática 3',
        disponibilidade_horario: 'manhã',
        limite_membros: 10,
        nivel_dificuldade: 'intermediário',
        objetivos: 'Praticar modelagem, queries complexas e administração de banco',
        criado_por: user3?.id
      },
      {
        nome: 'Gestão de Projetos - Metodologias Ágeis',
        descricao: 'Estudo de Scrum, Kanban e outras metodologias ágeis para gestão de projetos de TI.',
        materia: 'Gestão de Projetos',
        curso: 'Gestão da Tecnologia da Informação',
        tipo_encontro: 'presencial',
        localizacao: 'Sala de Reuniões 2',
        disponibilidade_horario: 'tarde',
        limite_membros: 15,
        nivel_dificuldade: 'iniciante',
        objetivos: 'Entender metodologias ágeis, simular projetos, estudar ferramentas',
        criado_por: user4?.id
      },
      {
        nome: 'Estrutura de Dados - Algoritmos',
        descricao: 'Grupo para resolver exercícios de estrutura de dados, árvores, grafos e algoritmos de ordenação.',
        materia: 'Estrutura de Dados',
        curso: 'Análise e Desenvolvimento de Sistemas',
        tipo_encontro: 'presencial',
        localizacao: 'Lab de Programação 1',
        disponibilidade_horario: 'manhã',
        limite_membros: 6,
        nivel_dificuldade: 'avançado',
        objetivos: 'Implementar estruturas de dados, resolver problemas complexos',
        criado_por: user1?.id
      }
    ];

    // Inserir grupos
    for (const grupo of grupos) {
      if (!grupo.criado_por) continue;

      const stmt = db.prepare(`
        INSERT INTO grupos (
          nome, descricao, materia, curso, tipo_encontro, localizacao, 
          disponibilidade_horario, limite_membros, nivel_dificuldade, 
          objetivos, criado_por, data_criacao, ativo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), 1)
      `);
      
      try {
        const result = stmt.run(
          grupo.nome, grupo.descricao, grupo.materia, grupo.curso,
          grupo.tipo_encontro, grupo.localizacao, grupo.disponibilidade_horario,
          grupo.limite_membros, grupo.nivel_dificuldade, grupo.objetivos,
          grupo.criado_por
        );
        
        // Adicionar o criador como membro do grupo
        const membroStmt = db.prepare(`
          INSERT INTO membros_grupo (grupo_id, usuario_id, papel, data_entrada)
          VALUES (?, ?, 'admin', datetime('now'))
        `);
        membroStmt.run(result.lastInsertRowid, grupo.criado_por);
        
        console.log(`✅ Grupo criado: ${grupo.nome}`);
      } catch (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          console.log(`⚠️  Grupo já existe: ${grupo.nome}`);
        } else {
          console.error(`❌ Erro ao criar grupo ${grupo.nome}:`, err.message);
        }
      }
    }

    // Adicionar alguns membros aos grupos
    try {
      const grupoCalculo = db.prepare('SELECT id FROM grupos WHERE nome LIKE ?').get('%Cálculo I%');
      const grupoReact = db.prepare('SELECT id FROM grupos WHERE nome LIKE ?').get('%React.js%');
      
      if (grupoCalculo && user2) {
        const stmt = db.prepare(`
          INSERT OR IGNORE INTO membros_grupo (grupo_id, usuario_id, papel, data_entrada)
          VALUES (?, ?, 'membro', datetime('now'))
        `);
        stmt.run(grupoCalculo.id, user2.id);
        console.log('✅ Maria adicionada ao grupo de Cálculo I');
      }
      
      if (grupoReact && user3) {
        const stmt = db.prepare(`
          INSERT OR IGNORE INTO membros_grupo (grupo_id, usuario_id, papel, data_entrada)
          VALUES (?, ?, 'membro', datetime('now'))
        `);
        stmt.run(grupoReact.id, user3.id);
        console.log('✅ Pedro adicionado ao grupo de React.js');
      }
    } catch (err) {
      console.log('⚠️  Erro ao adicionar membros:', err.message);
    }

    // Criar algumas notificações de exemplo
    try {
      if (user1 && user2) {
        const notificationStmt = db.prepare(`
          INSERT INTO notificacoes (usuario_id, tipo, titulo, mensagem, data_criacao)
          VALUES (?, ?, ?, ?, datetime('now'))
        `);
        
        notificationStmt.run(
          user1.id,
          'grupo_atualizado',
          'Novo membro no grupo',
          'Maria Santos entrou no grupo "Cálculo I - Preparação para P2"'
        );
        
        notificationStmt.run(
          user2.id,
          'membro_aceito',
          'Participação aceita',
          'Sua solicitação para participar do grupo "Cálculo I - Preparação para P2" foi aceita!'
        );
        
        console.log('✅ Notificações de exemplo criadas');
      }
    } catch (err) {
      console.log('⚠️  Erro ao criar notificações:', err.message);
    }

    console.log('\n🎉 Dados de exemplo criados com sucesso!');
    console.log('\n📝 Credenciais para teste:');
    console.log('Email: joao.silva@fatec.sp.gov.br | Senha: 123456');
    console.log('Email: maria.santos@fatec.sp.gov.br | Senha: 123456');
    console.log('Email: pedro.oliveira@fatec.sp.gov.br | Senha: 123456');
    console.log('Email: ana.costa@fatec.sp.gov.br | Senha: 123456\n');

  } catch (error) {
    console.error('❌ Erro ao criar dados de exemplo:', error);
  }
}

// Executar se chamado directly
if (require.main === module) {
  createSampleData().then(() => {
    process.exit(0);
  });
}

module.exports = createSampleData;