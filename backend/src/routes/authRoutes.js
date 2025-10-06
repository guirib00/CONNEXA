const express = require('express');
const AuthController = require('../controllers/AuthController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Rotas públicas
router.post('/cadastro', AuthController.validacoesCadastro, AuthController.cadastrar);
router.post('/login', AuthController.validacoesLogin, AuthController.login);
router.get('/verificar-email/:token', AuthController.verificarEmail);
router.post('/reenviar-verificacao', AuthController.reenviarVerificacao);

// Rotas protegidas
router.get('/verificar-token', auth, AuthController.verificarToken);
router.post('/refresh-token', auth, AuthController.refreshToken);

module.exports = router;