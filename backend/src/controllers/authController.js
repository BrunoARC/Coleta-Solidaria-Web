const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
const { env } = require('../config/env');
const { validarCadastro, validarLogin } = require('../validators/authValidator');

const SALT_ROUNDS = 10;

/**
 * RF01 — Cadastro de novos usuários (MORADOR ou CATADOR) com hash bcrypt
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const validacao = validarCadastro(req.body);
    if (!validacao.valido) {
      return res.status(400).json({
        erro: 'Dados de cadastro inválidos.',
        detalhes: validacao.erros,
      });
    }

    const { nome, email, senha, perfil } = validacao.dados;

    const existente = await query('SELECT id FROM usuarios WHERE email = $1', [email]);
    if (existente.rows.length > 0) {
      return res.status(409).json({
        erro: 'Este e-mail já está cadastrado.',
      });
    }

    const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);

    const resultado = await query(
      `INSERT INTO usuarios (nome, email, senha_hash, perfil)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nome, email, perfil, pontos, criado_em`,
      [nome, email, senhaHash, perfil]
    );

    const usuario = resultado.rows[0];

    return res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso.',
      usuario,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * RF02 — Login de usuários cadastrados retornando token JWT (id + perfil + expiração)
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const validacao = validarLogin(req.body);
    if (!validacao.valido) {
      return res.status(400).json({
        erro: 'Dados de login inválidos.',
        detalhes: validacao.erros,
      });
    }

    const { email, senha } = validacao.dados;

    const resultado = await query(
      `SELECT id, nome, email, senha_hash, perfil, pontos, criado_em
       FROM usuarios
       WHERE email = $1`,
      [email]
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        erro: 'E-mail ou senha inválidos.',
      });
    }

    const usuarioDb = resultado.rows[0];
    const senhaCorreta = await bcrypt.compare(senha, usuarioDb.senha_hash);

    if (!senhaCorreta) {
      return res.status(401).json({
        erro: 'E-mail ou senha inválidos.',
      });
    }

    // Payload do JWT contendo obrigatoriamente identificador (id) e perfil (RF02)
    const token = jwt.sign(
      {
        id: usuarioDb.id,
        perfil: usuarioDb.perfil,
        nome: usuarioDb.nome,
        email: usuarioDb.email,
      },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      mensagem: 'Login realizado com sucesso.',
      token,
      usuario: {
        id: usuarioDb.id,
        nome: usuarioDb.nome,
        email: usuarioDb.email,
        perfil: usuarioDb.perfil,
        pontos: usuarioDb.pontos,
        criado_em: usuarioDb.criado_em,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * RF03 — Logout (autenticação stateless via JWT: descarte efetivo ocorre no cliente)
 * POST /api/auth/logout
 */
function logout(req, res) {
  return res.status(200).json({
    mensagem: 'Logout realizado com sucesso. Descarte o token armazenado no cliente.',
  });
}

/**
 * RF04 — Retorna os dados atualizados do usuário autenticado via JWT
 * GET /api/auth/me
 */
async function me(req, res, next) {
  try {
    const resultado = await query(
      `SELECT id, nome, email, perfil, pontos, criado_em
       FROM usuarios
       WHERE id = $1`,
      [req.usuario.id]
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        erro: 'Usuário associado ao token não encontrado.',
      });
    }

    return res.status(200).json({
      usuario: resultado.rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, logout, me };
