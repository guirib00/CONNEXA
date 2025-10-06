const nodemailer = require('nodemailer');
const crypto = require('crypto');

class EmailService {
  constructor() {
    // Só criar transporter se as configurações estão disponíveis
    if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      this.transporter = nodemailer.createTransporter({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
    } else {
      console.log('🟡 Modo desenvolvimento - Emails não serão enviados (configure EMAIL_HOST, EMAIL_USER, EMAIL_PASS no .env)');
      this.transporter = null;
    }
  }

  // Verificar se a configuração de email está correta
  async verificarConfiguracao() {
    try {
      if (!this.transporter) {
        console.log('⚠️ Transporter de email não configurado - modo desenvolvimento');
        return false;
      }
      await this.transporter.verify();
      console.log('✅ Configuração de email verificada com sucesso');
      return true;
    } catch (error) {
      console.error('❌ Erro na configuração de email:', error);
      return false;
    }
  }

  // Gerar token de verificação
  gerarTokenVerificacao() {
    return crypto.randomBytes(32).toString('hex');
  }

  // Enviar email de verificação
  async enviarEmailVerificacao(email, nome, token) {
    const linkVerificacao = `${process.env.FRONTEND_URL}/verificar-email/${token}`;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verificação de Email - Connexa</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 10px 10px 0 0;
          }
          .content {
            background: #f8f9fa;
            padding: 30px;
            border-radius: 0 0 10px 10px;
          }
          .button {
            display: inline-block;
            background: #667eea;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 5px;
            margin: 20px 0;
            font-weight: bold;
          }
          .footer {
            text-align: center;
            color: #666;
            font-size: 12px;
            margin-top: 20px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🎓 Connexa</h1>
          <p>Bem-vindo à plataforma de grupos de estudo!</p>
        </div>
        <div class="content">
          <h2>Olá, ${nome}!</h2>
          <p>Obrigado por se cadastrar na <strong>Connexa</strong>! Para completar seu cadastro e começar a participar de grupos de estudo, você precisa verificar seu email institucional.</p>
          
          <p>Clique no botão abaixo para verificar seu email:</p>
          
          <a href="${linkVerificacao}" class="button">Verificar Email</a>
          
          <p>Ou copie e cole este link no seu navegador:</p>
          <p style="word-break: break-all; background: #e9ecef; padding: 10px; border-radius: 5px;">${linkVerificacao}</p>
          
          <p><strong>Este link expira em 24 horas.</strong></p>
          
          <hr style="margin: 30px 0; border: 1px solid #dee2e6;">
          
          <h3>O que você pode fazer na Connexa:</h3>
          <ul>
            <li>✅ Criar grupos de estudo para suas matérias</li>
            <li>🔍 Buscar grupos existentes por matéria e objetivo</li>
            <li>👥 Conectar-se com colegas do seu curso</li>
            <li>📚 Organizar estudos para provas e projetos</li>
            <li>💬 Comunicar-se em tempo real com seu grupo</li>
          </ul>
        </div>
        <div class="footer">
          <p>Este email foi enviado automaticamente. Não responda a este email.</p>
          <p>Se você não se cadastrou na Connexa, pode ignorar este email.</p>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"Connexa - Grupos de Estudo" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🎓 Verificação de Email - Connexa',
      html: htmlContent,
      text: `
        Olá, ${nome}!

        Bem-vindo à Connexa! Para completar seu cadastro, clique no link abaixo:
        ${linkVerificacao}

        Este link expira em 24 horas.

        Se você não se cadastrou na Connexa, ignore este email.
      `
    };

    try {
      if (!this.transporter) {
        console.log('🟡 Email de verificação não enviado - modo desenvolvimento');
        console.log(`📧 Em produção seria enviado para: ${email}`);
        console.log(`🔗 Link de verificação: ${linkVerificacao}`);
        return { sucesso: true, messageId: 'dev-mode-no-email', modo: 'desenvolvimento' };
      }
      
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email de verificação enviado:', info.messageId);
      return { sucesso: true, messageId: info.messageId };
    } catch (error) {
      console.error('Erro ao enviar email de verificação:', error);
      throw new Error('Falha ao enviar email de verificação');
    }
  }

  // Enviar notificação de convite para grupo
  async enviarNotificacaoConvite(email, nomeConvidado, nomeGrupo, nomeQuemConvida) {
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Convite para Grupo - Connexa</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #667eea;">🎓 Convite para Grupo de Estudo</h2>
          
          <p>Olá, <strong>${nomeConvidado}</strong>!</p>
          
          <p><strong>${nomeQuemConvida}</strong> convidou você para participar do grupo de estudo <strong>"${nomeGrupo}"</strong> na plataforma Connexa.</p>
          
          <p>Acesse a plataforma para aceitar ou recusar este convite:</p>
          
          <a href="${process.env.FRONTEND_URL}/grupos" style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0;">Ver Convite</a>
          
          <p>Não perca a oportunidade de estudar em grupo e potencializar seu aprendizado!</p>
          
          <hr>
          <p style="font-size: 12px; color: #666;">Este email foi enviado automaticamente pela Connexa.</p>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"Connexa - Grupos de Estudo" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `📚 Convite para o grupo "${nomeGrupo}" - Connexa`,
      html: htmlContent
    };

    try {
      if (!this.transporter) {
        console.log('⚠️ Email de convite não enviado - modo desenvolvimento sem configuração SMTP');
        return { sucesso: true, messageId: 'dev-mode-no-email', modo: 'desenvolvimento' };
      }
      
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email de convite enviado:', info.messageId);
      return { sucesso: true, messageId: info.messageId };
    } catch (error) {
      console.error('Erro ao enviar email de convite:', error);
      throw new Error('Falha ao enviar email de convite');
    }
  }

  // Validar se é um email institucional
  static validarEmailInstitucional(email) {
    const dominiosPermitidos = process.env.ALLOWED_EMAIL_DOMAINS 
      ? process.env.ALLOWED_EMAIL_DOMAINS.split(',')
      : ['fatec.sp.gov.br', 'usp.br', 'unicamp.br', 'unesp.br'];

    const dominio = email.split('@')[1];
    return dominiosPermitidos.includes(dominio.toLowerCase());
  }

  // Verificar se email está ativo (simulado - em produção usar serviço real)
  static async verificarEmailAtivo(email) {
    // Em produção, integrar com serviço como ZeroBounce, Hunter.io, etc.
    // Por enquanto, simular verificação
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simular 95% de emails válidos
        const isValid = Math.random() > 0.05;
        resolve(isValid);
      }, 1000);
    });
  }
}

module.exports = EmailService;