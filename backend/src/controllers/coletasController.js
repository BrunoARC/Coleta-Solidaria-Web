/**
 * TEMPLATE — Módulos 2 e 3 (Agendamento e Gestão de Coletas)
 *
 * - Integrante 2 (Morador): RF05, RF06, RF07
 * - Integrante 3 (Catador): RF08, RF09, RF10, RF11
 *
 * A autenticação (JWT) e autorização por perfil (RF04) já estão configuradas
 * em backend/src/routes/coletasRoutes.js. Basta implementar a lógica e as queries
 * usando `req.usuario.id` e as tabelas `coletas` e `coleta_materiais`.
 */

function respostaTemplate(res, requisito, integrante, descricao) {
  return res.status(501).json({
    mensagem: `Endpoint em modo template (${requisito} — ${integrante}).`,
    descricao,
    status: 'NAO_IMPLEMENTADO',
  });
}

// Integrante 2 — RF05: Agendar coleta (MORADOR)
async function agendarColeta(req, res) {
  return respostaTemplate(
    res,
    'RF05',
    'Integrante 2',
    'Permitir que o morador agende uma coleta informando endereço, bairro, data/horário e tipos de materiais.'
  );
}

// Integrante 2 — RF06: Listar coletas do morador (MORADOR)
async function listarMinhasColetas(req, res) {
  return respostaTemplate(
    res,
    'RF06',
    'Integrante 2',
    'Exibir ao morador suas coletas agendadas com seus respectivos status.'
  );
}

// Integrante 2 — RF07: Cancelar coleta pendente (MORADOR)
async function cancelarColeta(req, res) {
  return respostaTemplate(
    res,
    'RF07',
    'Integrante 2',
    'Permitir que o morador cancele uma coleta com status PENDENTE.'
  );
}

// Integrante 3 — RF08: Listar coletas disponíveis/pendentes com filtro por bairro (CATADOR)
async function listarColetasDisponiveis(req, res) {
  return respostaTemplate(
    res,
    'RF08',
    'Integrante 3',
    'Exibir ao catador lista de coletas pendentes, permitindo filtrar por bairro.'
  );
}

// Integrante 3 — RF09: Aceitar coleta disponível (CATADOR)
async function aceitarColeta(req, res) {
  return respostaTemplate(
    res,
    'RF09',
    'Integrante 3',
    'Permitir que o catador aceite uma coleta disponível.'
  );
}

// Integrante 3 — RF10: Concluir coleta informando peso em kg por material (CATADOR)
async function concluirColeta(req, res) {
  return respostaTemplate(
    res,
    'RF10',
    'Integrante 3',
    'Permitir que o catador conclua uma coleta aceita informando peso (kg) por material e atribuindo pontos ao morador (RF13).'
  );
}

// Integrante 3 — RF11: Histórico de coletas realizadas pelo catador (CATADOR)
async function listarHistoricoCatador(req, res) {
  return respostaTemplate(
    res,
    'RF11',
    'Integrante 3',
    'Exibir ao catador o histórico de coletas realizadas e o total de material recolhido.'
  );
}

module.exports = {
  agendarColeta,
  listarMinhasColetas,
  cancelarColeta,
  listarColetasDisponiveis,
  aceitarColeta,
  concluirColeta,
  listarHistoricoCatador,
};
