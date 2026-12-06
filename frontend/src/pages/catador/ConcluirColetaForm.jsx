import { useState } from 'react';
import { concluirColeta } from '../../services/coletasCatadorService';
import { formatarKg } from '../../utils/formatadores';

const PESO_MAXIMO_KG = 1000;

function converterPeso(texto) {
  const normalizado = String(texto).trim().replace(',', '.');
  if (normalizado === '') {
    return null;
  }
  const numero = Number(normalizado);
  return Number.isFinite(numero) ? numero : NaN;
}

/**
 * RF10 — Formulário para concluir uma coleta aceita, informando o peso (kg) de cada material.
 */
export function ConcluirColetaForm({ coleta, onConcluida }) {
  const [pesos, setPesos] = useState(() =>
    Object.fromEntries(coleta.materiais.map((m) => [m.tipo_material_id, '']))
  );
  const [errosCampos, setErrosCampos] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  const totalKg = coleta.materiais.reduce((soma, m) => {
    const peso = converterPeso(pesos[m.tipo_material_id]);
    return Number.isFinite(peso) && peso > 0 ? soma + peso : soma;
  }, 0);

  function alterarPeso(tipoId, valor) {
    setPesos((atual) => ({ ...atual, [tipoId]: valor }));
    setErrosCampos((atual) => ({ ...atual, [tipoId]: undefined }));
  }

  // RNF06 — Validação no frontend antes de enviar à API
  function validar() {
    const erros = {};
    for (const material of coleta.materiais) {
      const peso = converterPeso(pesos[material.tipo_material_id]);
      if (peso === null) {
        erros[material.tipo_material_id] = 'Informe o peso (use 0 se não havia este material).';
      } else if (Number.isNaN(peso) || peso < 0) {
        erros[material.tipo_material_id] = 'Informe um peso válido, maior ou igual a zero.';
      } else if (peso > PESO_MAXIMO_KG) {
        erros[material.tipo_material_id] = `O peso deve ser de no máximo ${PESO_MAXIMO_KG} kg.`;
      }
    }
    setErrosCampos(erros);

    if (Object.keys(erros).length > 0) {
      return false;
    }
    if (totalKg <= 0) {
      setErroGeral('O peso total recolhido deve ser maior que zero.');
      return false;
    }
    return true;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErroGeral('');

    if (!validar()) {
      return;
    }

    setEnviando(true);
    try {
      const resposta = await concluirColeta(
        coleta.id,
        coleta.materiais.map((m) => ({
          tipo_material_id: m.tipo_material_id,
          peso_kg: converterPeso(pesos[m.tipo_material_id]),
        }))
      );
      onConcluida(resposta);
    } catch (err) {
      setErroGeral(err.message || 'Não foi possível concluir a coleta.');
      setEnviando(false);
    }
  }

  return (
    <form className="form-concluir" onSubmit={handleSubmit} noValidate>
      <h3>Registrar conclusão</h3>
      <p className="texto-secundario">Informe o peso recolhido de cada material, em kg.</p>

      {erroGeral && (
        <div className="alerta alerta-erro" role="alert">
          {erroGeral}
        </div>
      )}

      <div className="grid-pesos">
        {coleta.materiais.map((material) => {
          const id = `peso-${coleta.id}-${material.tipo_material_id}`;
          return (
            <div className="form-grupo" key={material.tipo_material_id}>
              <label htmlFor={id}>
                <span
                  className="chip-cor"
                  style={{ backgroundColor: material.cor }}
                  aria-hidden="true"
                />
                {material.nome} (kg)
              </label>
              <input
                id={id}
                type="number"
                inputMode="decimal"
                min="0"
                max={PESO_MAXIMO_KG}
                step="0.01"
                placeholder="0,00"
                value={pesos[material.tipo_material_id]}
                onChange={(e) => alterarPeso(material.tipo_material_id, e.target.value)}
                aria-invalid={Boolean(errosCampos[material.tipo_material_id])}
              />
              {errosCampos[material.tipo_material_id] && (
                <span className="erro-campo">{errosCampos[material.tipo_material_id]}</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="rodape-concluir">
        <span>
          Total: <strong>{formatarKg(totalKg)}</strong>
        </span>
        <button type="submit" className="btn btn-primario" disabled={enviando}>
          {enviando ? 'Concluindo...' : 'Concluir coleta'}
        </button>
      </div>
    </form>
  );
}
