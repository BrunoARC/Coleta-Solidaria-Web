const express = require('express');
const authController = require('../controllers/authController');
const { autenticarJWT } = require('../middlewares/authMiddleware');

const router = express.Router();

// RF01 — Cadastro de novos usuários (MORADOR ou CATADOR)
router.post('/register', authController.register);

// RF02 — Login com e-mail e senha (retorna JWT)
router.post('/login', authController.login);

// RF03 — Logout (stateless)
router.post('/logout', autenticarJWT, authController.logout);

// RF04 — Retorna dados do usuário autenticado
router.get('/me', autenticarJWT, authController.me);

module.exports = router;
