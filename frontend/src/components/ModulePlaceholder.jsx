/**
 * Componente reutilizável de template para os módulos dos Integrantes 2, 3, 4 e 5.
 * Facilita a visualização de quais requisitos, endpoints e tabelas já estão prontos.
 */
export function ModulePlaceholder({
  titulo,
  integrante,
  requisitos = [],
  descricao,
  endpoints = [],
  tabelas = [],
}) {
  return (
    <section className="card">
      <span className="tag-template">Template — {integrante}</span>
      <h1>{titulo}</h1>
      <p className="texto-secundario">{descricao}</p>

      {requisitos.length > 0 && (
        <div>
          <h3>Requisitos Funcionais</h3>
          <ul className="lista-info">
            {requisitos.map((req) => (
              <li key={req}>{req}</li>
            ))}
          </ul>
        </div>
      )}

      {endpoints.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <h3>Endpoints já protegidos no Backend (JWT + Perfil)</h3>
          <ul className="lista-info">
            {endpoints.map((ep) => (
              <li key={ep}>
                <code>{ep}</code>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tabelas.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <h3>Tabelas prontas no PostgreSQL</h3>
          <ul className="lista-info">
            {tabelas.map((tabela) => (
              <li key={tabela}>
                <code>{tabela}</code>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
