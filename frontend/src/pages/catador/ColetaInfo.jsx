import { formatarDataHora, formatarKg } from '../../utils/formatadores';

/**
 * Dados de uma coleta exibidos nas telas do catador (Módulo 3).
 * Com `mostrarPesos`, cada material exibe o peso recolhido.
 */
export function ColetaInfo({ coleta, mostrarPesos = false }) {
  return (
    <div className="coleta-info">
      <div className="coleta-cabecalho">
        <span className="coleta-data">{formatarDataHora(coleta.data_hora_preferida)}</span>
        <span className="coleta-bairro">{coleta.bairro}</span>
      </div>

      <p className="coleta-endereco">{coleta.endereco}</p>
      <p className="texto-secundario coleta-morador">Solicitada por {coleta.morador_nome}</p>

      {coleta.observacoes && (
        <p className="coleta-observacoes">
          <strong>Observações:</strong> {coleta.observacoes}
        </p>
      )}

      <ul className="lista-materiais" aria-label="Materiais">
        {coleta.materiais.map((material) => (
          <li key={material.tipo_material_id} className="chip-material">
            <span className="chip-cor" style={{ backgroundColor: material.cor }} aria-hidden="true" />
            {material.nome}
            {mostrarPesos && material.peso_kg !== null && (
              <span className="chip-peso">{formatarKg(material.peso_kg)}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
