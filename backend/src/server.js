const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

// Server start time para monitoramento
const serverStartTime = new Date();

const database = require('./database/database');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const groupRoutes = require('./routes/groupRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;

// Rate limiting com diferentes limites por endpoint
const createRateLimiter = (windowMs, max, message) => rateLimit({
  windowMs,
  max,
  message: { error: message, retry: true, code: 'RATE_LIMIT_EXCEEDED' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiting geral
const generalLimiter = createRateLimiter(
  parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  parseInt(process.env.RATE_LIMIT_MAX) || 100,
  'Muitas requisições. Tente novamente em alguns minutos.'
);

// Rate limiting mais restritivo para autenticação
const authLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 minutes
  10, // Máximo 10 tentativas de login por IP
  'Muitas tentativas de login. Tente novamente em 15 minutos.'
);

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
app.use(generalLimiter);

// Middleware de timeout para requisições
app.use((req, res, next) => {
  const timeout = parseInt(process.env.REQUEST_TIMEOUT) || 30000; // 30 segundos
  
  req.setTimeout(timeout, () => {
    console.error(`⏱️ Timeout na requisição: ${req.method} ${req.url}`);
    if (!res.headersSent) {
      res.status(408).json({
        error: 'Timeout da requisição',
        message: 'A requisição demorou muito para ser processada. Tente novamente.',
        code: 'REQUEST_TIMEOUT',
        retry: true
      });
    }
  });
  
  next();
});

// Middleware de logging simples
app.use((req, res, next) => {
  if (req.method === 'POST') {
    console.log(`\n🔍 ${req.method} ${req.url}`);
    console.log(`📏 Content-Length: ${req.get('Content-Length')}`);
    console.log(`📝 Content-Type: ${req.get('Content-Type')}`);
  }
  next();
});

app.use(express.json({ 
  limit: '10mb',
  verify: (req, res, buf, encoding) => {
    // Log do JSON bruto quando há problemas
    if (req.get('Content-Type')?.includes('application/json')) {
      const bodyStr = buf.toString();
      console.log(`📋 Body recebido (${bodyStr.length} chars):`, bodyStr.substring(0, 200) + (bodyStr.length > 200 ? '...' : ''));
    }
  }
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Socket.IO para notificações em tempo real
io.on('connection', (socket) => {
  console.log('Usuário conectado:', socket.id);
  
  socket.on('join-user', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`Usuário ${userId} entrou na sala`);
  });
  
  socket.on('join-group', (groupId) => {
    socket.join(`group-${groupId}`);
    console.log(`Usuário entrou no grupo ${groupId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('Usuário desconectado:', socket.id);
  });
});

// Tornar io disponível globalmente para uso nos controllers
app.set('io', io);

// Routes
app.use('/api/auth', authLimiter, authRoutes); // Rate limiting específico para auth
app.use('/api/users', userRoutes);
app.use('/api/grupos', groupRoutes);
app.use('/api/notificacoes', notificationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Connexa API está rodando!',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0'
  });
});

// Endpoint de monitoramento
app.get('/api/monitoring/json-errors', (req, res) => {
  res.json({
    total: jsonErrorStats.count,
    lastOccurrence: jsonErrorStats.lastOccurrence,
    patterns: jsonErrorStats.patterns,
    uptime: process.uptime(),
    serverStartTime: serverStartTime,
    recommendations: [
      jsonErrorStats.count > 10 ? 'Alto número de erros JSON detectado' : 'Nível normal de erros',
      'Verifique a estabilidade da conexão de rede dos clientes',
      'Considere implementar retry automático no frontend'
    ]
  });
});

// Sistema de monitoramento de erros JSON
const jsonErrorStats = {
  count: 0,
  lastOccurrence: null,
  patterns: {}
};

// Middleware específico para erros de JSON parsing
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    // Coleta estatísticas para monitoramento
    jsonErrorStats.count++;
    jsonErrorStats.lastOccurrence = new Date();
    
    const pattern = err.message.substring(0, 50);
    jsonErrorStats.patterns[pattern] = (jsonErrorStats.patterns[pattern] || 0) + 1;
    
    console.error('\n❌ ERRO DE JSON PARSING ❌');
    console.error('Timestamp:', new Date().toISOString());
    console.error('URL:', req.url);
    console.error('Method:', req.method);
    console.error('Error:', err.message);
    console.error('IP:', req.ip || req.connection.remoteAddress);
    console.error('User-Agent:', req.get('User-Agent'));
    console.error('Content-Length:', req.get('Content-Length'));
    console.error('Total erros JSON hoje:', jsonErrorStats.count);
    console.error('========================\n');
    
    // Log estruturado para possível integração com sistemas de monitoramento
    const errorLog = {
      type: 'JSON_PARSE_ERROR',
      timestamp: new Date().toISOString(),
      url: req.url,
      method: req.method,
      error: err.message,
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent'),
      contentLength: req.get('Content-Length'),
      totalErrorsToday: jsonErrorStats.count
    };
    
    // Em produção, aqui você enviaria para um serviço de monitoramento
    if (process.env.NODE_ENV === 'production') {
      // TODO: Enviar para serviço de monitoramento (ex: Sentry, LogRocket, etc.)
      console.log('ERROR_LOG:', JSON.stringify(errorLog));
    }
    
    return res.status(400).json({
      error: 'JSON inválido',
      message: 'Os dados enviados estão malformados ou incompletos. Verifique a conexão de rede e tente novamente.',
      code: 'INVALID_JSON',
      retry: true, // Indica que o cliente pode tentar novamente
      timestamp: new Date().toISOString(),
      details: process.env.NODE_ENV === 'development' ? {
        originalError: err.message,
        url: req.url,
        method: req.method,
        contentLength: req.get('Content-Length'),
        contentType: req.get('Content-Type'),
        position: err.message.match(/position (\d+)/)?.[1]
      } : undefined
    });
  }
  next(err);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Algo deu errado!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Erro interno do servidor'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Initialize database and start server
async function startServer() {
  try {
    await database.connect();
    console.log('Database inicializado com sucesso!');
    
    server.listen(PORT, () => {
      console.log(`🚀 Servidor Connexa rodando na porta ${PORT}`);
      console.log(`📱 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
      console.log(`🌐 API URL: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Erro ao inicializar o servidor:', error);
    process.exit(1);
  }
}

startServer();

module.exports = { app, io };