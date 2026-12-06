/**
 * RNF06 — Validação de entrada do Módulo 3 (Gestão de Coletas — Catador)
 */

const MAX_INT = 2147483647;
const PESO_MAXIMO_KG = 1000;

function converterIdPositivo(valor) {
  const texto = typeof valor === 'number' ? String(valor) : valor;
  if (typeof texto !== 'string' || !/^\d+$/.test(texto)) {
    return null;
  }
  const numero = Number(texto);
  return numero > 0 && numero <= MAX_INT ? numero : null;
}

// RF08 — Filtro opcional por bairro (?bairro=...)
function validarFiltroBairro(valor) {
  if (valor === undefined || valor === null) {
    return { valido: true, bairro: null };
  }
  if (typeof valor !== 'string') {
    return { valido: false, erro: 'Informe o bairro uma única vez como texto.' };
  }

  const bairro = valor.trim();
  if (bairro.length > 100) {
    return { valido: false, erro: 'O bairro deve ter no máximo 100 caracteres.' };
  }
  return { valido: true, bairro: bairro || null };
}

/**
 * RF10 — Corpo esperado:
 * { "materiais": [ { "tipo_material_id": 1, "peso_kg": 2.5 }, ... ] }
 */
function validarConclusao(body = {}) {
  const erros = {};
  const materiais = [];

  if (!Array.isArray(body.materiais) || body.materiais.length === 0) {
    erros.materiais = 'Informe o peso (kg) recolhido de cada material da coleta.';
    return { valido: false, erros, dados: { materiais } };
  }

  const vistos = new Set();

  body.materiais.forEach((item, indice) => {
    const tipoId = converterIdPositivo(item?.tipo_material_id);
    const peso = typeof item?.peso_kg === 'string' ? Number(item.peso_kg) : item?.peso_kg;

    if (tipoId === null) {
      erros[`materiais[${indice}].tipo_material_id`] = 'Material inválido.';
      return;
    }
    if (vistos.has(tipoId)) {
      erros[`materiais[${indice}].tipo_material_id`] = 'Material informado mais de uma vez.';
      return;
    }
    vistos.add(tipoId);

    if (typeof peso !== 'number' || !Number.isFinite(peso) || peso < 0) {
      erros[`materiais[${indice}].peso_kg`] = 'O peso deve ser um número maior ou igual a zero.';
      return;
    }
    if (peso > PESO_MAXIMO_KG) {
      erros[`materiais[${indice}].peso_kg`] = `O peso deve ser de no máximo ${PESO_MAXIMO_KG} kg.`;
      return;
    }

    // Trabalha em centésimos de kg para evitar erros de ponto flutuante
    materiais.push({ tipo_material_id: tipoId, peso_centesimos: Math.round(peso * 100) });
  });

  if (Object.keys(erros).length === 0) {
    const totalCentesimos = materiais.reduce((soma, m) => soma + m.peso_centesimos, 0);
    if (totalCentesimos <= 0) {
      erros.materiais = 'O peso total recolhido deve ser maior que zero.';
    }
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
    dados: { materiais },
  };
}

module.exports = {
  PESO_MAXIMO_KG,
  converterIdPositivo,
  validarFiltroBairro,
  validarConclusao,
};
