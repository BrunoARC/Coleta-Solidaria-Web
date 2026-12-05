const express = require('express');
const educacaoController = require('../controllers/educacaoController');
const { autenticarJWT, autorizarPerfil } = require('../middlewares/authMiddleware');

const router = express.Router();

// Módulo 5 — Informações, Educação Ambiental e IA (Integrante 5: RF15, RF16, RF17)
router.use(autenticarJWT);

router.get('/guia', autorizarPerfil('MORADOR', 'CATADOR'), educacaoController.listarGuiaMateriais);
router.get(
  '/pontos-coleta',
  autorizarPerfil('MORADOR', 'CATADOR'),
  educacaoController.listarPontosColeta
);
router.post(
  '/assistente-ia',
  autorizarPerfil('MORADOR', 'CATADOR'),
  educacaoController.consultarAssistenteIA
);

module.exports = router;
