const express = require('express');
const coletasController = require('../controllers/coletasController');
const { autenticarJWT, autorizarPerfil } = require('../middlewares/authMiddleware');

const router = express.Router();

// Todas as rotas de coletas exigem autenticação JWT (RF04 — 401 se ausente/inválido)
router.use(autenticarJWT);

// ---- Rotas exclusivas de MORADOR (Integrante 2: RF05, RF06, RF07) ----
router.post('/', autorizarPerfil('MORADOR'), coletasController.agendarColeta);
router.get('/minhas', autorizarPerfil('MORADOR'), coletasController.listarMinhasColetas);
router.patch('/:id/cancelar', autorizarPerfil('MORADOR'), coletasController.cancelarColeta);

// ---- Rotas exclusivas de CATADOR (Integrante 3: RF08, RF09, RF10, RF11) ----
router.get('/disponiveis', autorizarPerfil('CATADOR'), coletasController.listarColetasDisponiveis);
router.patch('/:id/aceitar', autorizarPerfil('CATADOR'), coletasController.aceitarColeta);
router.get('/em-andamento', autorizarPerfil('CATADOR'), coletasController.listarColetasEmAndamento);
router.patch('/:id/concluir', autorizarPerfil('CATADOR'), coletasController.concluirColeta);
router.get('/historico', autorizarPerfil('CATADOR'), coletasController.listarHistoricoCatador);

module.exports = router;
