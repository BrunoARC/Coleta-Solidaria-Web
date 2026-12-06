import { apiRequest } from './api';

// Módulo 3 — Gestão de Coletas (Catador)

// RF08 — Coletas pendentes, com filtro opcional por bairro
export async function listarColetasDisponiveis(bairro) {
  const filtro = bairro ? `?bairro=${encodeURIComponent(bairro)}` : '';
  return apiRequest(`/coletas/disponiveis${filtro}`);
}

// RF09 — Aceitar uma coleta pendente
export async function aceitarColeta(coletaId) {
  return apiRequest(`/coletas/${coletaId}/aceitar`, { method: 'PATCH' });
}

// Apoio ao RF10 — Coletas aceitas por mim e ainda não concluídas
export async function listarColetasEmAndamento() {
  return apiRequest('/coletas/em-andamento');
}

// RF10 — Concluir coleta informando o peso (kg) de cada material
export async function concluirColeta(coletaId, materiais) {
  return apiRequest(`/coletas/${coletaId}/concluir`, {
    method: 'PATCH',
    body: JSON.stringify({ materiais }),
  });
}

// RF11 — Histórico de coletas concluídas e total recolhido
export async function buscarHistoricoCatador() {
  return apiRequest('/coletas/historico');
}
