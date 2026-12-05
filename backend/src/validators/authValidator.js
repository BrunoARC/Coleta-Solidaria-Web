const PERFIS_VALIDOS = ['MORADOR', 'CATADOR'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * RNF06 — Validação dos dados de cadastro no backend (RF01)
 */
function validarCadastro(body = {}) {
  const erros = {};

  const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const senha = typeof body.senha === 'string' ? body.senha : '';
  const perfil = typeof body.perfil === 'string' ? body.perfil.trim().toUpperCase() : '';

  if (!nome || nome.length < 3) {
    erros.nome = 'O nome deve ter pelo menos 3 caracteres.';
  } else if (nome.length > 120) {
    erros.nome = 'O nome deve ter no máximo 120 caracteres.';
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    erros.email = 'Informe um endereço de e-mail válido.';
  } else if (email.length > 150) {
    erros.email = 'O e-mail deve ter no máximo 150 caracteres.';
  }

  if (!senha || senha.length < 6) {
    erros.senha = 'A senha deve ter pelo menos 6 caracteres.';
  } else if (senha.length > 100) {
    erros.senha = 'A senha deve ter no máximo 100 caracteres.';
  }

  if (!PERFIS_VALIDOS.includes(perfil)) {
    erros.perfil = 'O perfil deve ser MORADOR ou CATADOR.';
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
    dados: { nome, email, senha, perfil },
  };
}

/**
 * RNF06 — Validação dos dados de login no backend (RF02)
 */
function validarLogin(body = {}) {
  const erros = {};

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const senha = typeof body.senha === 'string' ? body.senha : '';

  if (!email || !EMAIL_REGEX.test(email)) {
    erros.email = 'Informe um endereço de e-mail válido.';
  }

  if (!senha) {
    erros.senha = 'A senha é obrigatória.';
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
    dados: { email, senha },
  };
}

module.exports = { PERFIS_VALIDOS, validarCadastro, validarLogin };
