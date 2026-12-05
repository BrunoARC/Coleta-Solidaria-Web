import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { rotaInicialPorPerfil } from '../utils/rotas';

export function NotFoundPage() {
  const { usuario } = useAuth();
  const destino = usuario ? rotaInicialPorPerfil(usuario.perfil) : '/login';

  return (
    <div className="auth-container">
      <section className="card">
        <h1>404 — Página não encontrada</h1>
        <p className="texto-secundario">O endereço informado não existe na aplicação.</p>
        <Link to={destino} className="btn btn-primario">
          Ir para a página inicial
        </Link>
      </section>
    </div>
  );
}
