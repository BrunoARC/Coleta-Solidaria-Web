import { useEffect, useState } from 'react';
import { AuthContext } from './useAuth';
import { obterToken, removerToken, salvarToken } from '../services/api';
import { buscarUsuarioAtual, fazerLogin, fazerLogoutApi } from '../services/authService';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => obterToken());
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  // Ao iniciar a SPA, valida o token armazenado (se houver) consultando GET /api/auth/me
  useEffect(() => {
    let ativo = true;

    async function restaurarSessao() {
      const tokenSalvo = obterToken();

      if (!tokenSalvo) {
        if (ativo) {
          setUsuario(null);
          setToken(null);
          setCarregando(false);
        }
        return;
      }

      try {
        const resposta = await buscarUsuarioAtual();
        if (ativo) {
          setToken(tokenSalvo);
          setUsuario(resposta.usuario);
        }
      } catch {
        // Token ausente, inválido ou expirado: descarta no cliente
        removerToken();
        if (ativo) {
          setToken(null);
          setUsuario(null);
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    restaurarSessao();

    return () => {
      ativo = false;
    };
  }, []);

  // RF02 — Autentica e armazena o token JWT no cliente
  async function login({ email, senha }) {
    const resposta = await fazerLogin({ email, senha });
    salvarToken(resposta.token);
    setToken(resposta.token);
    setUsuario(resposta.usuario);
    return resposta.usuario;
  }

  // RF03 — Descarta o token armazenado no cliente e limpa o estado de sessão
  async function logout() {
    try {
      if (obterToken()) {
        await fazerLogoutApi();
      }
    } catch {
      // Mesmo se o token já estiver expirado ou a API indisponível, o cliente descarta o token
    } finally {
      removerToken();
      setToken(null);
      setUsuario(null);
    }
  }

  const value = {
    token,
    usuario,
    carregando,
    estaAutenticado: Boolean(token && usuario),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
