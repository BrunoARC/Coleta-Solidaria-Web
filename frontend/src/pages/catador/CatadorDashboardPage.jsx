import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/useAuth';

export function CatadorDashboardPage() {
  const { usuario } = useAuth();

  return (
    <div>
      <section className="card">
        <h1>Olá, {usuario?.nome}!</h1>
        <p className="texto-secundario">
          Bem-vindo(a) ao painel do <strong>Catador</strong>. Aqui você encontra solicitações de
          coleta disponíveis em Fortaleza, pode aceitar agendamentos e registrar conclusões.
        </p>

        <ul className="lista-info">
          <li>
            <strong>E-mail:</strong> {usuario?.email}
          </li>
          <li>
            <strong>Perfil:</strong> {usuario?.perfil}
          </li>
        </ul>
      </section>

      <div className="grid-cards">
        <article className="card">
          <h3>Coletas Disponíveis</h3>
          <p className="texto-secundario">
            Visualize solicitações pendentes de moradores, filtre por bairro e aceite coletas.
          </p>
          <Link to="/catador/disponiveis" className="btn btn-primario">
            Abrir módulo (RF08–RF09)
          </Link>
        </article>

        <article className="card">
          <h3>Minhas Coletas e Histórico</h3>
          <p className="texto-secundario">
            Conclua coletas aceitas informando o peso por material e acompanhe seu total recolhido.
          </p>
          <Link to="/catador/historico" className="btn btn-secundario">
            Abrir módulo (RF10–RF11)
          </Link>
        </article>
      </div>
    </div>
  );
}
