const express = require('express');
const impactoController = require('../controllers/impactoController');
const { autenticarJWT, autorizarPerfil } = require('../middlewares/authMiddleware');

const router = express.Router();

// Módulo 4 — Exclusivo para MORADOR (Integrante 4: RF12, RF13, RF14)
router.use(autenticarJWT);
router.use(autorizarPerfil('MORADOR'));

router.get('/meu', impactoController.obterMeuImpacto);
router.get('/ranking', impactoController.obterRanking);

module.exports = router;
