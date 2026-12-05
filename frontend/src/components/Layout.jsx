import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { rotaInicialPorPerfil } from '../utils/rotas';

const LINKS_POR_PERFIL = {
  MORADOR: [
    { to: '/morador', label: 'Início', end: true },
    { to: '/morador/agendar', label: 'Agendar Coleta' },
    { to: '/morador/coletas', label: 'Minhas Coletas' },
    { to: '/morador/impacto', label: 'Impacto e Ranking' },
    { to: '/morador/educacao', label: 'Educação e Pontos' },
  ],
  CATADOR: [
    { to: '/catador', label: 'Início', end: true },
    { to: '/catador/disponiveis', label: 'Coletas Disponíveis' },
    { to: '/catador/historico', label: 'Histórico' },
  ],
};

/**
 * Layout das áreas autenticadas.
 * RF03 — Botão Sair (logout)
 * RF04 — Exibe no menu apenas as funcionalidades correspondentes ao perfil logado
 */
export function Layout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const links = LINKS_POR_PERFIL[usuario?.perfil] || [];
  const homeUrl = rotaInicialPorPerfil(usuario?.perfil);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div>
      <header className="navbar">
        <NavLink to={homeUrl} className="navbar-brand">
          Coleta Solidária
        </NavLink>

        <nav className="navbar-links" aria-label="Navegação principal">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'ativo' : '')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar-usuario">
          <span>{usuario?.nome}</span>
          <span className="badge-perfil">{usuario?.perfil}</span>
          <button type="button" className="btn btn-sair" onClick={handleLogout}>
            Sair
          </button>
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
