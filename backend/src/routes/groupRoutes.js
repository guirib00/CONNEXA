const express = require('express');
const GroupController = require('../controllers/GroupController');
const { auth, adminGroup } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas de grupo são protegidas
router.use(auth);

// Rotas de grupos
router.post('/cadastro', GroupController.validacoesCriacao, GroupController.criar);
router.get('/buscar', GroupController.buscar);
router.get('/recomendacoes', GroupController.obterRecomendacoes);
router.get('/:id', GroupController.obterDetalhes);

// Solicitações de entrada
router.post('/:id/solicitar-entrada', GroupController.solicitarEntrada);

// Gestão de solicitações (apenas admins)
router.get('/:id/solicitacoes', GroupController.listarSolicitacoes);
router.put('/solicitacoes/:solicitacaoId/aprovar', GroupController.aprovarSolicitacao);
router.put('/solicitacoes/:solicitacaoId/rejeitar', GroupController.rejeitarSolicitacao);

// Recomendações
router.put('/:id/ocultar-recomendacao', GroupController.ocultarRecomendacao);

module.exports = router;