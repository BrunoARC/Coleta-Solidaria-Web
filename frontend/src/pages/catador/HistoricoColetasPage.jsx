import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  buscarHistoricoCatador,
  listarColetasEmAndamento,
} from '../../services/coletasCatadorService';
import { formatarData, formatarKg } from '../../utils/formatadores';
import { ColetaInfo } from './ColetaInfo';
import { ConcluirColetaForm } from './ConcluirColetaForm';
import './catador.css';

/**
 * Módulo 3 — Integrante 3
 * RF10 — Concluir coletas aceitas informando o peso por material
 * RF11 — Histórico de coletas realizadas com o total recolhido
 */
export function HistoricoColetasPage() {
  const [versao, setVersao] = useState(0);
  const [emAndamento, setEmAndamento] = useState([]);
  const [historico, setHistorico] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const [andamento, realizadas] = await Promise.all([
          listarColetasEmAndamento(),
          buscarHistoricoCatador(),
        ]);
        if (ativo) {
          setEmAndamento(andamento.coletas);
          setHistorico(realizadas);
          setErro('');
        }
      } catch (err) {
        if (ativo) {
          setErro(err.message || 'Não foi possível carregar suas coletas.');
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, [versao]);

  function handleConcluida(resposta) {
    const pontos = resposta.pontosAtribuidos;
    setSucesso(
      `Coleta concluída! ${formatarKg(resposta.totalKg)} recolhidos` +
        (pontos > 0 ? ` e ${pontos} pontos creditados ao morador.` : '.')
    );
    setVersao((v) => v + 1);
  }

  if (carregando && !historico) {
    return <p className="texto-secundario">Carregando suas coletas...</p>;
  }

  const resumo = historico?.resumo;
  const concluidas = historico?.coletas ?? [];

  return (
    <div>
      <section className="card">
        <h1>Minhas coletas</h1>
        <p className="texto-secundario">
          Conclua as coletas que você aceitou informando o peso recolhido e acompanhe o seu
          histórico.
        </p>
      </section>

      {sucesso && (
        <div className="alerta alerta-sucesso" role="status">
          {sucesso}
        </div>
      )}
      {erro && (
        <div className="alerta alerta-erro" role="alert">
          {erro}
        </div>
      )}

      {/* RF10 — Coletas aceitas aguardando conclusão */}
      <section className="secao">
        <h2>Em andamento ({emAndamento.length})</h2>
        {emAndamento.length === 0 ? (
          <div className="card estado-vazio">
            <p>Você não tem coletas aceitas aguardando conclusão.</p>
            <Link to="/catador/disponiveis" className="btn btn-primario">
              Ver coletas disponíveis
            </Link>
          </div>
        ) : (
          <div className="lista-coletas">
            {emAndamento.map((coleta) => (
              <article key={coleta.id} className="card coleta-card">
                <ColetaInfo coleta={coleta} />
                <ConcluirColetaForm coleta={coleta} onConcluida={handleConcluida} />
              </article>
            ))}
          </div>
        )}
      </section>

      {/* RF11 — Histórico e total recolhido */}
      <section className="secao">
        <h2>Histórico</h2>

        <div className="card">
          <div className="resumo-totais">
            <div>
              <span className="resumo-valor">{resumo?.totalColetas ?? 0}</span>
              <span className="texto-secundario">
                {resumo?.totalColetas === 1 ? 'coleta concluída' : 'coletas concluídas'}
              </span>
            </div>
            <div>
              <span className="resumo-valor">{formatarKg(resumo?.totalKg)}</span>
              <span className="texto-secundario">de material recolhido</span>
            </div>
          </div>

          {resumo?.porMaterial.length > 0 && (
            <table className="tabela">
              <caption>Total recolhido por material</caption>
              <thead>
                <tr>
                  <th scope="col">Material</th>
                  <th scope="col" className="numero">
                    Peso
                  </th>
                </tr>
              </thead>
              <tbody>
                {resumo.porMaterial.map((material) => (
                  <tr key={material.tipo_material_id}>
                    <td>
                      <span
                        className="chip-cor"
                        style={{ backgroundColor: material.cor }}
                        aria-hidden="true"
                      />
                      {material.nome}
                    </td>
                    <td className="numero">{formatarKg(material.total_kg)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {concluidas.length === 0 ? (
          <p className="texto-secundario">Nenhuma coleta concluída até o momento.</p>
        ) : (
          <div className="card tabela-rolagem">
            <table className="tabela">
              <caption>Coletas concluídas</caption>
              <thead>
                <tr>
                  <th scope="col">Concluída em</th>
                  <th scope="col">Local</th>
                  <th scope="col">Materiais</th>
                  <th scope="col" className="numero">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {concluidas.map((coleta) => (
                  <tr key={coleta.id}>
                    <td>{formatarData(coleta.concluida_em)}</td>
                    <td>
                      {coleta.endereco}
                      <br />
                      <span className="texto-secundario">{coleta.bairro}</span>
                    </td>
                    <td>
                      {coleta.materiais
                        .filter((m) => Number(m.peso_kg) > 0)
                        .map((m) => `${m.nome}: ${formatarKg(m.peso_kg)}`)
                        .join(' · ')}
                    </td>
                    <td className="numero">{formatarKg(coleta.total_kg)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
