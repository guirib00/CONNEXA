const express = require('express');
const UserController = require('../controllers/UserController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas de usuário são protegidas
router.use(auth);

// Perfil do usuário
router.get('/perfil', UserController.obterPerfil);
router.put('/perfil', UserController.validacoesAtualizacao, UserController.atualizarPerfil);

// Busca de usuários
router.get('/buscar', UserController.buscarParaConvite);

// Estatísticas e grupos
router.get('/estatisticas', UserController.obterEstatisticas);
router.get('/grupos', UserController.listarGrupos);

module.exports = router;