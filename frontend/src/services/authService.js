import { apiRequest } from './api';

// RF01 — Cadastro de usuário
export async function cadastrarUsuario({ nome, email, senha, perfil }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ nome, email, senha, perfil }),
  });
}

// RF02 — Login com e-mail e senha
export async function fazerLogin({ email, senha }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, senha }),
  });
}

// RF03 — Logout (stateless)
export async function fazerLogoutApi() {
  return apiRequest('/auth/logout', {
    method: 'POST',
  });
}

// RF04 — Busca os dados do usuário autenticado via token JWT
export async function buscarUsuarioAtual() {
  return apiRequest('/auth/me', {
    method: 'GET',
  });
}
