/**
 * TEMPLATE — Módulo 4 (Impacto Ambiental e Gamificação)
 *
 * - Integrante 4: RF12, RF13, RF14
 *
 * A autenticação (JWT) e autorização por perfil (RF04) já estão configuradas
 * em backend/src/routes/impactoRoutes.js. As tabelas `usuarios`, `coletas`,
 * `coleta_materiais`, `tipos_material` (com `fator_co2_por_kg`) e `historico_pontos`
 * já estão modeladas em banco/01_schema.sql.
 */

function respostaTemplate(res, requisito, descricao) {
  return res.status(501).json({
    mensagem: `Endpoint em modo template (${requisito} — Integrante 4).`,
    descricao,
    status: 'NAO_IMPLEMENTADO',
  });
}

// Integrante 4 — RF12 e RF13: Impacto ambiental e pontuação do morador
async function obterMeuImpacto(req, res) {
  return respostaTemplate(
    res,
    'RF12 / RF13',
    'Calcular e exibir kg reciclados, economia estimada de CO₂ e pontos acumulados do morador.'
  );
}

// Integrante 4 — RF14: Ranking dos moradores com mais pontos
async function obterRanking(req, res) {
  return respostaTemplate(
    res,
    'RF14',
    'Exibir ranking dos moradores com mais pontos acumulados.'
  );
}

module.exports = { obterMeuImpacto, obterRanking };
