import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';

/**
 * RF04 — Protege rotas privadas no frontend:
 * - Redireciona para /login quando não houver usuário autenticado.
 * - Redireciona para /acesso-negado quando o perfil não tiver permissão.
 */
export function ProtectedRoute({ perfisPermitidos }) {
  const { estaAutenticado, usuario, carregando } = useAuth();
  const location = useLocation();

  if (carregando) {
    return <div className="tela-carregando">Verificando sessão...</div>;
  }

  if (!estaAutenticado) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (perfisPermitidos && !perfisPermitidos.includes(usuario.perfil)) {
    return <Navigate to="/acesso-negado" replace />;
  }

  return <Outlet />;
}
