import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/useAuth';

export function MoradorDashboardPage() {
  const { usuario } = useAuth();

  return (
    <div>
      <section className="card">
        <h1>Olá, {usuario?.nome}!</h1>
        <p className="texto-secundario">
          Bem-vindo(a) ao painel do <strong>Morador</strong>. Aqui você pode agendar coletas de
          materiais recicláveis em Fortaleza, acompanhar seu impacto ambiental e consultar
          cooperativas parceiras.
        </p>

        <ul className="lista-info">
          <li>
            <strong>E-mail:</strong> {usuario?.email}
          </li>
          <li>
            <strong>Perfil:</strong> {usuario?.perfil}
          </li>
          <li>
            <strong>Pontos acumulados:</strong> {usuario?.pontos ?? 0} pts
          </li>
        </ul>
      </section>

      <div className="grid-cards">
        <article className="card">
          <h3>Agendar Coleta</h3>
          <p className="texto-secundario">
            Solicite a retirada de plástico, papel, vidro, metal ou eletrônicos no seu endereço.
          </p>
          <Link to="/morador/agendar" className="btn btn-primario">
            Abrir módulo (RF05)
          </Link>
        </article>

        <article className="card">
          <h3>Minhas Coletas</h3>
          <p className="texto-secundario">
            Acompanhe o status das suas solicitações e cancele coletas ainda pendentes.
          </p>
          <Link to="/morador/coletas" className="btn btn-secundario">
            Abrir módulo (RF06–RF07)
          </Link>
        </article>

        <article className="card">
          <h3>Impacto e Ranking</h3>
          <p className="texto-secundario">
            Veja sua economia estimada de CO₂, pontos acumulados e ranking dos moradores.
          </p>
          <Link to="/morador/impacto" className="btn btn-secundario">
            Abrir módulo (RF12–RF14)
          </Link>
        </article>

        <article className="card">
          <h3>Educação e Pontos</h3>
          <p className="texto-secundario">
            Consulte o guia de separação, cooperativas em Fortaleza e o assistente com IA.
          </p>
          <Link to="/morador/educacao" className="btn btn-secundario">
            Abrir módulo (RF15–RF17)
          </Link>
        </article>
      </div>
    </div>
  );
}
