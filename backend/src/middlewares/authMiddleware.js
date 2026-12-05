const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

/**
 * RF04 / RNF04 — Middleware de autenticação JWT (stateless)
 * Espera o cabeçalho: Authorization: Bearer <token>
 * Retorna 401 (Unauthorized) quando ausente, malformado, inválido ou expirado.
 */
function autenticarJWT(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      erro: 'Token de autenticação não fornecido ou malformado.',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      erro: 'Token de autenticação não fornecido.',
    });
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);

    req.usuario = {
      id: payload.id,
      perfil: payload.perfil,
      nome: payload.nome,
      email: payload.email,
    };

    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        erro: 'Token expirado. Faça login novamente.',
      });
    }

    return res.status(401).json({
      erro: 'Token inválido.',
    });
  }
}

/**
 * RF04 — Middleware de autorização por perfil (RBAC simples)
 * Uso: router.post('/coletas', autenticarJWT, autorizarPerfil('MORADOR'), controller)
 * Retorna 403 (Forbidden) quando o perfil do usuário não tem permissão.
 */
function autorizarPerfil(...perfisPermitidos) {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        erro: 'Usuário não autenticado.',
      });
    }

    if (!perfisPermitidos.includes(req.usuario.perfil)) {
      return res.status(403).json({
        erro: 'Acesso negado. Seu perfil não tem permissão para esta operação.',
      });
    }

    return next();
  };
}

module.exports = { autenticarJWT, autorizarPerfil };
