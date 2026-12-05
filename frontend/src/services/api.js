const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const TOKEN_STORAGE_KEY = 'coleta_solidaria_token';

export function obterToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function salvarToken(token) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function removerToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

/**
 * Cliente HTTP centralizado para comunicação com a API REST.
 * Envia automaticamente o cabeçalho `Authorization: Bearer <token>` (RNF04).
 */
export async function apiRequest(endpoint, options = {}) {
  const token = obterToken();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Resposta sem corpo JSON
  }

  if (!response.ok) {
    const error = new Error(data?.erro || 'Erro ao comunicar com o servidor.');
    error.status = response.status;
    error.detalhes = data?.detalhes || null;
    error.data = data;
    throw error;
  }

  return data;
}
