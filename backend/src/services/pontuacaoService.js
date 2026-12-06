/**
 * Regra de pontuação do morador por coleta concluída (RF13).
 *
 * Usada pelo Módulo 3 no momento em que o catador conclui a coleta (RF10),
 * para que a conclusão, o peso e os pontos sejam gravados na mesma transação.
 * A regra pertence ao Módulo 4 (Integrante 4): ajuste aqui se a equipe definir outra.
 */

const PONTOS_POR_KG = 10;

function calcularPontosDaColeta(totalKg) {
  if (!Number.isFinite(totalKg) || totalKg <= 0) {
    return 0;
  }
  return Math.round(totalKg * PONTOS_POR_KG);
}

module.exports = { PONTOS_POR_KG, calcularPontosDaColeta };
