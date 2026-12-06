import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { aceitarColeta, listarColetasDisponiveis } from '../../services/coletasCatadorService';
import { ColetaInfo } from './ColetaInfo';
import './catador.css';

/**
 * Módulo 3 — Integrante 3
 * RF08 — Lista de coletas disponíveis (pendentes) com filtro por bairro
 * RF09 — Aceitar coleta disponível
 */
export function ColetasDisponiveisPage() {
  const [bairro, setBairro] = useState('');
  const [versao, setVersao] = useState(0);
  const [coletas, setColetas] = useState([]);
  const [bairros, setBairros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [aceitandoId, setAceitandoId] = useState(null);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const resposta = await listarColetasDisponiveis(bairro);
        if (ativo) {
          setColetas(resposta.coletas);
          setBairros(resposta.bairrosDisponiveis);
        }
      } catch (err) {
        if (ativo) {
          setErro(err.message || 'Não foi possível carregar as coletas disponíveis.');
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
  }, [bairro, versao]);

  function recarregar() {
    setCarregando(true);
    setVersao((v) => v + 1);
  }

  function handleAtualizar() {
    setErro('');
    setSucesso('');
    recarregar();
  }

  function handleFiltro(event) {
    setErro('');
    setSucesso('');
    setCarregando(true);
    setBairro(event.target.value);
  }

  async function handleAceitar(coleta) {
    setErro('');
    setSucesso('');
    setAceitandoId(coleta.id);
    try {
      await aceitarColeta(coleta.id);
      setSucesso(`Coleta em ${coleta.bairro} aceita! Ela agora está em "Minhas coletas".`);
    } catch (err) {
      setErro(err.message || 'Não foi possível aceitar a coleta.');
    } finally {
      setAceitandoId(null);
      recarregar();
    }
  }

  // Mantém o bairro selecionado no filtro mesmo que não tenha mais coletas pendentes
  const opcoesBairro =
    bairro && !bairros.some((b) => b.bairro === bairro)
      ? [...bairros, { bairro, total: 0 }]
      : bairros;

  return (
    <div>
      <section className="card">
        <h1>Coletas disponíveis</h1>
        <p className="texto-secundario">
          Solicitações de moradores que ainda aguardam um catador. Filtre pelo bairro onde você
          atua e aceite as coletas que pode realizar.
        </p>

        <div className="barra-filtro">
          <div className="form-grupo">
            <label htmlFor="filtro-bairro">Bairro</label>
            <select id="filtro-bairro" value={bairro} onChange={handleFiltro}>
              <option value="">Todos os bairros</option>
              {opcoesBairro.map((opcao) => (
                <option key={opcao.bairro} value={opcao.bairro}>
                  {opcao.bairro} ({opcao.total})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="btn btn-secundario"
            onClick={handleAtualizar}
            disabled={carregando}
          >
            Atualizar
          </button>
        </div>
      </section>

      {sucesso && (
        <div className="alerta alerta-sucesso" role="status">
          {sucesso} <Link to="/catador/historico">Ir para minhas coletas</Link>
        </div>
      )}
      {erro && (
        <div className="alerta alerta-erro" role="alert">
          {erro}
        </div>
      )}

      {carregando && coletas.length === 0 ? (
        <p className="texto-secundario">Carregando coletas...</p>
      ) : coletas.length === 0 ? (
        <section className="card estado-vazio">
          <p>
            {bairro
              ? `Nenhuma coleta pendente em ${bairro} no momento.`
              : 'Nenhuma coleta pendente no momento.'}
          </p>
          <p className="texto-secundario">Volte mais tarde ou atualize a lista.</p>
        </section>
      ) : (
        <>
          <p className="texto-secundario contagem">
            {coletas.length === 1 ? '1 coleta disponível' : `${coletas.length} coletas disponíveis`}
            {bairro && ` em ${bairro}`}
          </p>
          <div className="lista-coletas" aria-busy={carregando}>
            {coletas.map((coleta) => (
              <article key={coleta.id} className="card coleta-card">
                <ColetaInfo coleta={coleta} />
                <div className="coleta-acoes">
                  <button
                    type="button"
                    className="btn btn-primario"
                    onClick={() => handleAceitar(coleta)}
                    disabled={aceitandoId !== null}
                  >
                    {aceitandoId === coleta.id ? 'Aceitando...' : 'Aceitar coleta'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
