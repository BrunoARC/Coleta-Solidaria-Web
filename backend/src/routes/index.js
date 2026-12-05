const express = require('express');
const authRoutes = require('./authRoutes');
const coletasRoutes = require('./coletasRoutes');
const impactoRoutes = require('./impactoRoutes');
const educacaoRoutes = require('./educacaoRoutes');
const { testarConexao } = require('../config/database');

const router = express.Router();

router.get('/health', async (req, res, next) => {
  try {
    const bancoAgora = await testarConexao();
    return res.status(200).json({
      status: 'ok',
      servico: 'Coleta Solidária API',
      bancoConectado: true,
      timestamp: bancoAgora,
    });
  } catch (err) {
    return next(err);
  }
});

router.use('/auth', authRoutes);
router.use('/coletas', coletasRoutes);
router.use('/impacto', impactoRoutes);
router.use('/educacao', educacaoRoutes);

module.exports = router;
