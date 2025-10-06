const express = require('express');
const NotificationController = require('../controllers/NotificationController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas de notificação são protegidas
router.use(auth);

// Notificações gerais
router.get('/', NotificationController.listar);
router.get('/contadores', NotificationController.obterContadores);
router.put('/:id/lida', NotificationController.marcarComoLida);
router.put('/marcar-todas-lidas', NotificationController.marcarTodasComoLidas);
router.delete('/:id', NotificationController.excluir);

// Convites
router.get('/convites', NotificationController.listarConvites);
router.put('/convites/:conviteId/aceitar', NotificationController.aceitarConvite);
router.put('/convites/:conviteId/recusar', NotificationController.recusarConvite);

module.exports = router;