/**
 * Testes de integração — Módulo 3: Gestão de Coletas (Catador) — RF08 a RF11
 *
 * Como o agendamento (Módulo 2) pode ainda não estar implementado, as coletas
 * de teste são inseridas diretamente no banco.
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const { pool, query } = require('../src/config/database');
const { calcularPontosDaColeta } = require('../src/services/pontuacaoService');

let server;
let baseUrl;

const sufixo = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
const BAIRRO_A = `Benfica Teste ${sufixo}`;
const BAIRRO_B = `Aldeota Teste ${sufixo}`;
const SENHA = 'senhaSegura123';

const usuarios = {
  morador: { email: `m3.morador.${sufixo}@exemplo.com`, perfil: 'MORADOR' },
  catador: { email: `m3.catador.${sufixo}@exemplo.com`, perfil: 'CATADOR' },
  outroCatador: { email: `m3.catador2.${sufixo}@exemplo.com`, perfil: 'CATADOR' },
};

const materiaisPorSlug = {};
const coletas = {};

async function reqJson(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function criarUsuario(chave) {
  const usuario = usuarios[chave];
  const cadastro = await reqJson('/auth/register', {
    method: 'POST',
    body: { nome: `Teste ${chave}`, email: usuario.email, senha: SENHA, perfil: usuario.perfil },
  });
  assert.equal(cadastro.status, 201);
  usuario.id = cadastro.data.usuario.id;

  const login = await reqJson('/auth/login', {
    method: 'POST',
    body: { email: usuario.email, senha: SENHA },
  });
  assert.equal(login.status, 200);
  usuario.token = login.data.token;
}

async function inserirColeta({ bairro, slugs, status = 'PENDENTE', diasAFrente = 1 }) {
  const res = await query(
    `INSERT INTO coletas (morador_id, endereco, bairro, data_hora_preferida, observacoes, status)
     VALUES ($1, 'Rua dos Testes, 123', $2, NOW() + ($3 || ' days')::interval, 'Deixar na portaria', $4)
     RETURNING id`,
    [usuarios.morador.id, bairro, String(diasAFrente), status]
  );
  const id = res.rows[0].id;
  for (const slug of slugs) {
    await query('INSERT INTO coleta_materiais (coleta_id, tipo_material_id) VALUES ($1, $2)', [
      id,
      materiaisPorSlug[slug],
    ]);
  }
  return id;
}

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}/api`;
      resolve();
    });
  });

  for (const chave of Object.keys(usuarios)) {
    await criarUsuario(chave);
  }

  const materiais = await query('SELECT id, slug FROM tipos_material');
  for (const linha of materiais.rows) {
    materiaisPorSlug[linha.slug] = linha.id;
  }

  coletas.principal = await inserirColeta({ bairro: BAIRRO_A, slugs: ['plastico', 'papel'] });
  coletas.outroBairro = await inserirColeta({ bairro: BAIRRO_B, slugs: ['vidro'], diasAFrente: 2 });
  coletas.concorrida = await inserirColeta({ bairro: BAIRRO_A, slugs: ['metal'], diasAFrente: 3 });
  coletas.cancelada = await inserirColeta({ bairro: BAIRRO_A, slugs: ['papel'], status: 'CANCELADA' });
});

after(async () => {
  const ids = Object.values(usuarios)
    .map((u) => u.id)
    .filter(Boolean);
  await query('DELETE FROM coletas WHERE morador_id = ANY($1::int[])', [ids]);
  await query('DELETE FROM usuarios WHERE id = ANY($1::int[])', [ids]);
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
});

describe('RF08 — Coletas disponíveis com filtro por bairro', () => {
  it('Exige autenticação (401) e perfil CATADOR (403)', async () => {
    assert.equal((await reqJson('/coletas/disponiveis')).status, 401);
    const comoMorador = await reqJson('/coletas/disponiveis', { token: usuarios.morador.token });
    assert.equal(comoMorador.status, 403);
  });

  it('Lista apenas coletas PENDENTES, com materiais e nome do morador', async () => {
    const { status, data } = await reqJson('/coletas/disponiveis', {
      token: usuarios.catador.token,
    });
    assert.equal(status, 200);

    const ids = data.coletas.map((c) => c.id);
    assert.ok(ids.includes(coletas.principal));
    assert.ok(ids.includes(coletas.outroBairro));
    assert.ok(!ids.includes(coletas.cancelada));
    assert.ok(data.coletas.every((c) => c.status === 'PENDENTE'));

    const principal = data.coletas.find((c) => c.id === coletas.principal);
    assert.equal(principal.morador_nome, 'Teste morador');
    assert.deepEqual(principal.materiais.map((m) => m.slug).sort(), ['papel', 'plastico']);
    assert.equal(principal.morador_email, undefined);

    const bairros = data.bairrosDisponiveis.map((b) => b.bairro);
    assert.ok(bairros.includes(BAIRRO_A));
    assert.ok(bairros.includes(BAIRRO_B));
  });

  it('Filtra por bairro ignorando maiúsculas/minúsculas e espaços', async () => {
    const filtro = encodeURIComponent(`  ${BAIRRO_A.toUpperCase()} `);
    const { status, data } = await reqJson(`/coletas/disponiveis?bairro=${filtro}`, {
      token: usuarios.catador.token,
    });
    assert.equal(status, 200);
    assert.deepEqual(
      data.coletas.map((c) => c.id),
      [coletas.principal, coletas.concorrida]
    );
  });

  it('Rejeita filtro de bairro inválido com 400 (RNF06)', async () => {
    const { status } = await reqJson(`/coletas/disponiveis?bairro=${'x'.repeat(101)}`, {
      token: usuarios.catador.token,
    });
    assert.equal(status, 400);
  });
});

describe('RF09 — Aceitar coleta disponível', () => {
  it('Valida o id (400) e a existência da coleta (404)', async () => {
    const invalido = await reqJson('/coletas/abc/aceitar', {
      method: 'PATCH',
      token: usuarios.catador.token,
    });
    assert.equal(invalido.status, 400);

    const inexistente = await reqJson('/coletas/2147483000/aceitar', {
      method: 'PATCH',
      token: usuarios.catador.token,
    });
    assert.equal(inexistente.status, 404);
  });

  it('Aceita coleta pendente: status ACEITA, catador vinculado e data de aceite', async () => {
    const { status, data } = await reqJson(`/coletas/${coletas.principal}/aceitar`, {
      method: 'PATCH',
      token: usuarios.catador.token,
    });
    assert.equal(status, 200);
    assert.equal(data.coleta.status, 'ACEITA');
    assert.ok(data.coleta.aceita_em);

    const db = await query('SELECT catador_id FROM coletas WHERE id = $1', [coletas.principal]);
    assert.equal(db.rows[0].catador_id, usuarios.catador.id);
  });

  it('Coleta aceita sai da lista de disponíveis e aparece em andamento', async () => {
    const disponiveis = await reqJson('/coletas/disponiveis', { token: usuarios.catador.token });
    assert.ok(!disponiveis.data.coletas.some((c) => c.id === coletas.principal));

    const emAndamento = await reqJson('/coletas/em-andamento', { token: usuarios.catador.token });
    assert.equal(emAndamento.status, 200);
    assert.deepEqual(
      emAndamento.data.coletas.map((c) => c.id),
      [coletas.principal]
    );
  });

  it('Retorna 409 ao aceitar coleta já aceita ou cancelada', async () => {
    const jaAceita = await reqJson(`/coletas/${coletas.principal}/aceitar`, {
      method: 'PATCH',
      token: usuarios.outroCatador.token,
    });
    assert.equal(jaAceita.status, 409);

    const cancelada = await reqJson(`/coletas/${coletas.cancelada}/aceitar`, {
      method: 'PATCH',
      token: usuarios.catador.token,
    });
    assert.equal(cancelada.status, 409);
  });

  it('Em aceites simultâneos apenas um catador consegue', async () => {
    const [a, b] = await Promise.all([
      reqJson(`/coletas/${coletas.concorrida}/aceitar`, {
        method: 'PATCH',
        token: usuarios.catador.token,
      }),
      reqJson(`/coletas/${coletas.concorrida}/aceitar`, {
        method: 'PATCH',
        token: usuarios.outroCatador.token,
      }),
    ]);
    assert.deepEqual([a.status, b.status].sort(), [200, 409]);
  });
});

describe('RF10 — Concluir coleta informando peso por material', () => {
  const pesosValidos = () => [
    { tipo_material_id: materiaisPorSlug.plastico, peso_kg: 2.35 },
    { tipo_material_id: materiaisPorSlug.papel, peso_kg: '1.5' },
  ];

  it('Impede outro catador de concluir (403)', async () => {
    const { status } = await reqJson(`/coletas/${coletas.principal}/concluir`, {
      method: 'PATCH',
      token: usuarios.outroCatador.token,
      body: { materiais: pesosValidos() },
    });
    assert.equal(status, 403);
  });

  it('Impede concluir coleta que ainda está pendente', async () => {
    const { status } = await reqJson(`/coletas/${coletas.outroBairro}/concluir`, {
      method: 'PATCH',
      token: usuarios.catador.token,
      body: { materiais: [{ tipo_material_id: materiaisPorSlug.vidro, peso_kg: 1 }] },
    });
    assert.equal(status, 403);
  });

  it('Valida pesos: ausentes, negativos, total zero e material faltando (400)', async () => {
    const casos = [
      {},
      { materiais: [] },
      { materiais: [{ tipo_material_id: materiaisPorSlug.plastico, peso_kg: -1 }] },
      { materiais: [{ tipo_material_id: materiaisPorSlug.plastico, peso_kg: 'abc' }] },
      { materiais: [{ tipo_material_id: materiaisPorSlug.plastico, peso_kg: 5000 }] },
      {
        materiais: [
          { tipo_material_id: materiaisPorSlug.plastico, peso_kg: 0 },
          { tipo_material_id: materiaisPorSlug.papel, peso_kg: 0 },
        ],
      },
      // falta o papel
      { materiais: [{ tipo_material_id: materiaisPorSlug.plastico, peso_kg: 2 }] },
      // vidro não foi declarado nesta coleta
      { materiais: [...pesosValidos(), { tipo_material_id: materiaisPorSlug.vidro, peso_kg: 1 }] },
    ];

    for (const body of casos) {
      const { status } = await reqJson(`/coletas/${coletas.principal}/concluir`, {
        method: 'PATCH',
        token: usuarios.catador.token,
        body,
      });
      assert.equal(status, 400, `esperava 400 para ${JSON.stringify(body)}`);
    }

    const db = await query('SELECT status FROM coletas WHERE id = $1', [coletas.principal]);
    assert.equal(db.rows[0].status, 'ACEITA');
  });

  it('Conclui: grava pesos, status CONCLUIDA e atribui pontos ao morador (RF13)', async () => {
    const pontosAntes = (
      await query('SELECT pontos FROM usuarios WHERE id = $1', [usuarios.morador.id])
    ).rows[0].pontos;

    const { status, data } = await reqJson(`/coletas/${coletas.principal}/concluir`, {
      method: 'PATCH',
      token: usuarios.catador.token,
      body: { materiais: pesosValidos() },
    });

    assert.equal(status, 200);
    assert.equal(data.coleta.status, 'CONCLUIDA');
    assert.ok(data.coleta.concluida_em);
    assert.equal(data.totalKg, 3.85);

    const pontosEsperados = calcularPontosDaColeta(3.85);
    assert.equal(data.pontosAtribuidos, pontosEsperados);

    const pesos = Object.fromEntries(data.coleta.materiais.map((m) => [m.slug, m.peso_kg]));
    assert.deepEqual(pesos, { plastico: 2.35, papel: 1.5 });

    const morador = await query('SELECT pontos FROM usuarios WHERE id = $1', [usuarios.morador.id]);
    assert.equal(morador.rows[0].pontos, pontosAntes + pontosEsperados);

    const historico = await query(
      'SELECT pontos FROM historico_pontos WHERE coleta_id = $1',
      [coletas.principal]
    );
    assert.deepEqual(historico.rows, [{ pontos: pontosEsperados }]);
  });

  it('Não permite concluir a mesma coleta duas vezes (409) nem duplica pontos', async () => {
    const { status } = await reqJson(`/coletas/${coletas.principal}/concluir`, {
      method: 'PATCH',
      token: usuarios.catador.token,
      body: { materiais: pesosValidos() },
    });
    assert.equal(status, 409);

    const historico = await query('SELECT COUNT(*)::int AS n FROM historico_pontos WHERE coleta_id = $1', [
      coletas.principal,
    ]);
    assert.equal(historico.rows[0].n, 1);
  });
});

describe('RF11 — Histórico do catador com total recolhido', () => {
  it('Exibe coletas concluídas e totais por material', async () => {
    const { status, data } = await reqJson('/coletas/historico', {
      token: usuarios.catador.token,
    });
    assert.equal(status, 200);

    assert.equal(data.resumo.totalColetas, 1);
    assert.equal(data.resumo.totalKg, 3.85);
    assert.deepEqual(
      data.resumo.porMaterial.map((m) => [m.slug, m.total_kg]),
      [
        ['plastico', 2.35],
        ['papel', 1.5],
      ]
    );

    assert.equal(data.coletas.length, 1);
    assert.equal(data.coletas[0].id, coletas.principal);
    assert.equal(data.coletas[0].total_kg, 3.85);
  });

  it('Não mostra coletas de outros catadores', async () => {
    const { data } = await reqJson('/coletas/historico', { token: usuarios.outroCatador.token });
    assert.ok(!data.coletas.some((c) => c.id === coletas.principal));
  });

  it('Morador não acessa o histórico do catador (403)', async () => {
    const { status } = await reqJson('/coletas/historico', { token: usuarios.morador.token });
    assert.equal(status, 403);
  });
});
