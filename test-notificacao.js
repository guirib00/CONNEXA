const database = require('./backend/src/database/database');
const Grupo = require('./backend/src/models/Grupo');
const Usuario = require('./backend/src/models/Usuario');

async function testarNotificacao() {
  console.log('🧪 Testando sistema de notificações...\n');

  try {
    // Simular solicitação de entrada do usuário gui@fatec (ID 1) no grupo "Grupo Teste API" (ID 1)
    const grupoId = 1;
    const usuarioId = 1; // gui@fatec.sp.gov.br
    const mensagem = 'Teste de notificação corrigida';

    console.log('📝 Criando solicitação de entrada...');
    
    // Primeiro, vamos limpar solicitações antigas para este teste
    await database.run(
      'DELETE FROM solicitacoes_grupo WHERE id_grupo = ? AND id_usuario_solicitante = ?',
      [grupoId, usuarioId]
    );

    // Criar solicitação
    const solicitacaoId = await Grupo.solicitarEntrada(grupoId, usuarioId, mensagem);
    console.log(`✅ Solicitação criada com ID: ${solicitacaoId}`);

    // Buscar admins do grupo
    const admins = await database.all(
      `SELECT id_usuario FROM membros_grupo 
       WHERE id_grupo = ? AND papel = 'admin' AND status = 'ativo'`,
      [grupoId]
    );

    console.log(`👥 Encontrados ${admins.length} admins para notificar`);

    // Buscar dados do usuário que está solicitando
    const usuario = await Usuario.buscarPorId(usuarioId);
    const grupo = await Grupo.buscarPorId(grupoId);

    console.log(`👤 Usuário solicitante: ${usuario.nome_completo}`);
    console.log(`🏢 Grupo: ${grupo.nome_grupo}`);

    // Criar notificações para os admins
    for (const admin of admins) {
      console.log(`📧 Criando notificação para admin ID: ${admin.id_usuario}`);
      
      await database.run(
        `INSERT INTO notificacoes (id_usuario, id_grupo, tipo_evento, titulo, conteudo)
         VALUES (?, ?, 'solicitacao', ?, ?)`,
        [
          admin.id_usuario,
          grupoId,
          'Nova solicitação',
          `${usuario.nome_completo} solicitou entrada no grupo "${grupo.nome_grupo}"`
        ]
      );
    }

    // Verificar notificações criadas
    console.log('\n📬 Verificando notificações criadas:');
    const notificacoes = await database.all(
      `SELECT n.id, u.nome_completo as destinatario, n.tipo_evento, n.titulo, n.conteudo, n.data_criacao 
       FROM notificacoes n 
       JOIN usuarios u ON n.id_usuario = u.id 
       WHERE n.data_criacao >= datetime('now', '-1 minute')
       ORDER BY n.data_criacao DESC`,
      []
    );

    notificacoes.forEach((notif, index) => {
      console.log(`${index + 1}. Para: ${notif.destinatario}`);
      console.log(`   Tipo: ${notif.tipo_evento}`);
      console.log(`   Título: ${notif.titulo}`);
      console.log(`   Conteúdo: ${notif.conteudo}`);
      console.log(`   Data: ${notif.data_criacao}\n`);
    });

    console.log('✅ Teste concluído com sucesso!');

  } catch (error) {
    console.error('❌ Erro no teste:', error);
  }
}

testarNotificacao();