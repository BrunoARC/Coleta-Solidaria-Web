import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { rotaInicialPorPerfil } from '../utils/rotas';

/**
 * Evita que usuários já autenticados acessem /login ou /cadastro,
 * redirecionando para o painel correspondente ao seu perfil.
 */
export function PublicOnlyRoute() {
  const { estaAutenticado, usuario, carregando } = useAuth();

  if (carregando) {
    return <div className="tela-carregando">Carregando...</div>;
  }

  if (estaAutenticado) {
    return <Navigate to={rotaInicialPorPerfil(usuario.perfil)} replace />;
  }

  return <Outlet />;
}
