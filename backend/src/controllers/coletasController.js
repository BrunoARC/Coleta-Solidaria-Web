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

const { query, transacao } = require('../config/database');
const { calcularPontosDaColeta } = require('../services/pontuacaoService');
const {
  converterIdPositivo,
  validarFiltroBairro,
  validarConclusao,
} = require('../validators/coletasCatadorValidator');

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

// ============================================================================
// Módulo 3 — Gestão de Coletas (Catador) — Integrante 3: RF08, RF09, RF10, RF11
// ============================================================================

/** Erro de regra de negócio com status HTTP (lançado dentro de transações para forçar ROLLBACK). */
class ErroNegocio extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes;
  }
}

function responderErroNegocio(err, res, next) {
  if (err instanceof ErroNegocio) {
    const corpo = { erro: err.message };
    if (err.detalhes) {
      corpo.detalhes = err.detalhes;
    }
    return res.status(err.status).json(corpo);
  }
  return next(err);
}

const MENSAGEM_POR_STATUS = {
  ACEITA: 'Esta coleta já foi aceita por um catador.',
  CONCLUIDA: 'Esta coleta já foi concluída.',
  CANCELADA: 'Esta coleta foi cancelada pelo morador.',
  PENDENTE: 'Esta coleta ainda não foi aceita.',
};

/**
 * Consulta base: coleta + nome do morador + materiais (com peso, quando houver).
 * `filtro` é um trecho SQL aplicado no WHERE e `ordem` no ORDER BY.
 */
function sqlColetasComMateriais(filtro, ordem) {
  return `
    SELECT
      c.id,
      c.endereco,
      c.bairro,
      c.data_hora_preferida,
      c.observacoes,
      c.status,
      c.pontos_atribuidos,
      c.criado_em,
      c.aceita_em,
      c.concluida_em,
      m.nome AS morador_nome,
      COALESCE(
        json_agg(
          json_build_object(
            'tipo_material_id', tm.id,
            'slug', tm.slug,
            'nome', tm.nome,
            'icone', tm.icone,
            'cor', tm.cor,
            'peso_kg', cm.peso_kg
          )
          ORDER BY tm.nome
        ) FILTER (WHERE tm.id IS NOT NULL),
        '[]'::json
      ) AS materiais
    FROM coletas c
    JOIN usuarios m ON m.id = c.morador_id
    LEFT JOIN coleta_materiais cm ON cm.coleta_id = c.id
    LEFT JOIN tipos_material tm ON tm.id = cm.tipo_material_id
    WHERE ${filtro}
    GROUP BY c.id, m.nome
    ORDER BY ${ordem}
  `;
}

function somarPesos(materiais) {
  const centesimos = materiais.reduce(
    (soma, m) => soma + Math.round(Number(m.peso_kg || 0) * 100),
    0
  );
  return centesimos / 100;
}

/**
 * RF08 — Lista coletas disponíveis (PENDENTES), com filtro opcional por bairro
 * GET /api/coletas/disponiveis?bairro=Benfica
 */
async function listarColetasDisponiveis(req, res, next) {
  try {
    const filtro = validarFiltroBairro(req.query.bairro);
    if (!filtro.valido) {
      return res.status(400).json({
        erro: 'Filtro inválido.',
        detalhes: { bairro: filtro.erro },
      });
    }

    const condicoes = ["c.status = 'PENDENTE'"];
    const parametros = [];
    if (filtro.bairro) {
      parametros.push(filtro.bairro);
      condicoes.push(`LOWER(TRIM(c.bairro)) = LOWER($${parametros.length})`);
    }

    const [coletas, bairros] = await Promise.all([
      query(
        sqlColetasComMateriais(condicoes.join(' AND '), 'c.data_hora_preferida ASC, c.id ASC'),
        parametros
      ),
      // Bairros com coletas pendentes, para montar o filtro no frontend
      query(
        `SELECT MIN(TRIM(bairro)) AS bairro, COUNT(*)::int AS total
         FROM coletas
         WHERE status = 'PENDENTE'
         GROUP BY LOWER(TRIM(bairro))
         ORDER BY MIN(TRIM(bairro))`
      ),
    ]);

    return res.status(200).json({
      filtro: { bairro: filtro.bairro },
      total: coletas.rows.length,
      coletas: coletas.rows,
      bairrosDisponiveis: bairros.rows,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * RF09 — Catador aceita uma coleta PENDENTE
 * PATCH /api/coletas/:id/aceitar
 *
 * O UPDATE condicional (status = 'PENDENTE') é atômico: se dois catadores
 * aceitarem ao mesmo tempo, apenas um consegue; o outro recebe 409.
 */
async function aceitarColeta(req, res, next) {
  try {
    const coletaId = converterIdPositivo(req.params.id);
    if (coletaId === null) {
      return res.status(400).json({ erro: 'Identificador de coleta inválido.' });
    }

    const resultado = await query(
      `UPDATE coletas
       SET status = 'ACEITA',
           catador_id = $2,
           aceita_em = CURRENT_TIMESTAMP,
           atualizado_em = CURRENT_TIMESTAMP
       WHERE id = $1 AND status = 'PENDENTE'
       RETURNING id`,
      [coletaId, req.usuario.id]
    );

    if (resultado.rowCount === 0) {
      const existente = await query('SELECT status FROM coletas WHERE id = $1', [coletaId]);
      if (existente.rows.length === 0) {
        return res.status(404).json({ erro: 'Coleta não encontrada.' });
      }
      return res.status(409).json({
        erro: MENSAGEM_POR_STATUS[existente.rows[0].status] || 'Esta coleta não está disponível.',
      });
    }

    const coleta = await query(sqlColetasComMateriais('c.id = $1', 'c.id'), [coletaId]);

    return res.status(200).json({
      mensagem: 'Coleta aceita com sucesso.',
      coleta: coleta.rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * RF10 — Catador conclui uma coleta ACEITA por ele, informando o peso de cada material.
 * PATCH /api/coletas/:id/concluir
 * Corpo: { "materiais": [ { "tipo_material_id": 1, "peso_kg": 2.5 } ] }
 *
 * Na mesma transação: grava os pesos, marca a coleta como CONCLUIDA e
 * atribui os pontos ao morador (RF13), registrando em historico_pontos.
 */
async function concluirColeta(req, res, next) {
  try {
    const coletaId = converterIdPositivo(req.params.id);
    if (coletaId === null) {
      return res.status(400).json({ erro: 'Identificador de coleta inválido.' });
    }

    const validacao = validarConclusao(req.body);
    if (!validacao.valido) {
      return res.status(400).json({
        erro: 'Dados de conclusão inválidos.',
        detalhes: validacao.erros,
      });
    }

    const { materiais } = validacao.dados;
    const catadorId = req.usuario.id;

    const pontos = await transacao(async (client) => {
      // FOR UPDATE: bloqueia a linha para evitar conclusão em duplicidade
      const coletaRes = await client.query(
        'SELECT id, morador_id, catador_id, status FROM coletas WHERE id = $1 FOR UPDATE',
        [coletaId]
      );
      const coleta = coletaRes.rows[0];

      if (!coleta) {
        throw new ErroNegocio(404, 'Coleta não encontrada.');
      }
      if (coleta.catador_id !== catadorId) {
        throw new ErroNegocio(403, 'Esta coleta não foi aceita por você.');
      }
      if (coleta.status !== 'ACEITA') {
        throw new ErroNegocio(409, MENSAGEM_POR_STATUS[coleta.status]);
      }

      // Os materiais informados devem ser exatamente os declarados pelo morador
      const declaradosRes = await client.query(
        `SELECT cm.tipo_material_id, tm.nome
         FROM coleta_materiais cm
         JOIN tipos_material tm ON tm.id = cm.tipo_material_id
         WHERE cm.coleta_id = $1`,
        [coletaId]
      );
      const declarados = new Map(
        declaradosRes.rows.map((linha) => [linha.tipo_material_id, linha.nome])
      );
      const informados = new Set(materiais.map((m) => m.tipo_material_id));

      const faltando = [...declarados.keys()].filter((id) => !informados.has(id));
      const extras = [...informados].filter((id) => !declarados.has(id));

      if (faltando.length > 0 || extras.length > 0) {
        const detalhes = {};
        if (faltando.length > 0) {
          detalhes.faltando = faltando.map((id) => declarados.get(id));
        }
        if (extras.length > 0) {
          detalhes.naoDeclarados = extras;
        }
        throw new ErroNegocio(
          400,
          'Informe o peso de todos os materiais desta coleta (e somente deles).',
          detalhes
        );
      }

      await client.query(
        `UPDATE coleta_materiais cm
         SET peso_kg = v.peso
         FROM unnest($2::int[], $3::numeric[]) AS v(tipo_material_id, peso)
         WHERE cm.coleta_id = $1 AND cm.tipo_material_id = v.tipo_material_id`,
        [
          coletaId,
          materiais.map((m) => m.tipo_material_id),
          materiais.map((m) => (m.peso_centesimos / 100).toFixed(2)),
        ]
      );

      const totalKg = materiais.reduce((soma, m) => soma + m.peso_centesimos, 0) / 100;
      const pontosColeta = calcularPontosDaColeta(totalKg);

      await client.query(
        `UPDATE coletas
         SET status = 'CONCLUIDA',
             concluida_em = CURRENT_TIMESTAMP,
             pontos_atribuidos = $2,
             atualizado_em = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [coletaId, pontosColeta]
      );

      // RF13 — Pontos ao morador por coleta concluída
      if (pontosColeta > 0) {
        await client.query(
          `UPDATE usuarios
           SET pontos = pontos + $2, atualizado_em = CURRENT_TIMESTAMP
           WHERE id = $1`,
          [coleta.morador_id, pontosColeta]
        );
        await client.query(
          `INSERT INTO historico_pontos (morador_id, coleta_id, pontos, motivo)
           VALUES ($1, $2, $3, $4)`,
          [
            coleta.morador_id,
            coletaId,
            pontosColeta,
            `Coleta #${coletaId} concluída (${totalKg.toFixed(2)} kg reciclados)`,
          ]
        );
      }

      return pontosColeta;
    });

    const coleta = await query(sqlColetasComMateriais('c.id = $1', 'c.id'), [coletaId]);
    const coletaConcluida = coleta.rows[0];

    return res.status(200).json({
      mensagem: 'Coleta concluída com sucesso.',
      pontosAtribuidos: pontos,
      totalKg: somarPesos(coletaConcluida.materiais),
      coleta: coletaConcluida,
    });
  } catch (err) {
    return responderErroNegocio(err, res, next);
  }
}

/**
 * Apoio ao RF10 — Coletas aceitas pelo catador e ainda não concluídas
 * GET /api/coletas/em-andamento
 */
async function listarColetasEmAndamento(req, res, next) {
  try {
    const resultado = await query(
      sqlColetasComMateriais(
        "c.catador_id = $1 AND c.status = 'ACEITA'",
        'c.data_hora_preferida ASC, c.id ASC'
      ),
      [req.usuario.id]
    );

    return res.status(200).json({
      total: resultado.rows.length,
      coletas: resultado.rows,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * RF11 — Histórico de coletas concluídas pelo catador, com total recolhido
 * GET /api/coletas/historico
 */
async function listarHistoricoCatador(req, res, next) {
  try {
    const catadorId = req.usuario.id;

    const [coletas, porMaterial] = await Promise.all([
      query(
        sqlColetasComMateriais(
          "c.catador_id = $1 AND c.status = 'CONCLUIDA'",
          'c.concluida_em DESC, c.id DESC'
        ),
        [catadorId]
      ),
      query(
        `SELECT
           tm.id AS tipo_material_id,
           tm.slug,
           tm.nome,
           tm.cor,
           SUM(cm.peso_kg)::float8 AS total_kg
         FROM coletas c
         JOIN coleta_materiais cm ON cm.coleta_id = c.id
         JOIN tipos_material tm ON tm.id = cm.tipo_material_id
         WHERE c.catador_id = $1 AND c.status = 'CONCLUIDA'
         GROUP BY tm.id
         HAVING SUM(cm.peso_kg) > 0
         ORDER BY total_kg DESC, tm.nome`,
        [catadorId]
      ),
    ]);

    const coletasComTotal = coletas.rows.map((coleta) => ({
      ...coleta,
      total_kg: somarPesos(coleta.materiais),
    }));

    return res.status(200).json({
      resumo: {
        totalColetas: coletasComTotal.length,
        totalKg: somarPesos(porMaterial.rows.map((m) => ({ peso_kg: m.total_kg }))),
        porMaterial: porMaterial.rows,
      },
      coletas: coletasComTotal,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  agendarColeta,
  listarMinhasColetas,
  cancelarColeta,
  listarColetasDisponiveis,
  aceitarColeta,
  concluirColeta,
  listarColetasEmAndamento,
  listarHistoricoCatador,
};
