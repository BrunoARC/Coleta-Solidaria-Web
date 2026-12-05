import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { rotaInicialPorPerfil } from '../utils/rotas';

export function ForbiddenPage() {
  const { usuario } = useAuth();
  const destino = usuario ? rotaInicialPorPerfil(usuario.perfil) : '/login';

  return (
    <div className="auth-container">
      <section className="card">
        <h1>403 — Acesso negado</h1>
        <p className="texto-secundario">
          Seu perfil ({usuario?.perfil || 'visitante'}) não tem permissão para acessar esta página.
        </p>
        <Link to={destino} className="btn btn-primario">
          Voltar para meu painel
        </Link>
      </section>
    </div>
  );
}
