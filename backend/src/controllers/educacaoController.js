/**
 * TEMPLATE — Módulo 5 (Informações, Educação Ambiental e IA)
 *
 * - Integrante 5: RF15, RF16, RF17
 *
 * Os dados iniciais (seed) das tabelas `tipos_material` e `pontos_coleta`
 * já estão populados por banco/02_seed.sql.
 * Para RF17, utilize a variável `env.GEMINI_API_KEY` sempre no backend (nunca no frontend).
 */

function respostaTemplate(res, requisito, descricao) {
  return res.status(501).json({
    mensagem: `Endpoint em modo template (${requisito} — Integrante 5).`,
    descricao,
    status: 'NAO_IMPLEMENTADO',
  });
}

// Integrante 5 — RF15: Guia de separação de materiais recicláveis
async function listarGuiaMateriais(req, res) {
  return respostaTemplate(
    res,
    'RF15',
    'Exibir guia de separação de materiais recicláveis com descrição e ícone por categoria.'
  );
}

// Integrante 5 — RF16: Pontos de coleta e cooperativas parceiras em Fortaleza
async function listarPontosColeta(req, res) {
  return respostaTemplate(
    res,
    'RF16',
    'Exibir informações sobre cooperativas parceiras e ecopontos em Fortaleza.'
  );
}

// Integrante 5 — RF17: Funcionalidade com LLM via API no backend
async function consultarAssistenteIA(req, res) {
  return respostaTemplate(
    res,
    'RF17',
    'Consultar modelo de linguagem (LLM) pelo backend usando GEMINI_API_KEY do .env.'
  );
}

module.exports = {
  listarGuiaMateriais,
  listarPontosColeta,
  consultarAssistenteIA,
};
