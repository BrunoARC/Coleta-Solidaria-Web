const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { env } = require('../src/config/env');
const { pool, query } = require('../src/config/database');

let server;
let baseUrl;

const sufixo = Date.now();
const moradorEmail = `morador.teste.${sufixo}@exemplo.com`;
const catadorEmail = `catador.teste.${sufixo}@exemplo.com`;
let moradorToken;
let catadorToken;
let moradorId;
let catadorId;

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

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

after(async () => {
  await query('DELETE FROM coletas WHERE morador_id = $1 OR catador_id = $2', [
    moradorId ?? -1,
    catadorId ?? -1,
  ]);
  await query('DELETE FROM usuarios WHERE LOWER(email) IN ($1, $2)', [moradorEmail, catadorEmail]);
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
});

describe('Banco de Dados (RNF03) e Saúde da API', () => {
  it('GET /api/health retorna 200 e confirma conexão com PostgreSQL', async () => {
    const { status, data } = await reqJson('/health');
    assert.equal(status, 200);
    assert.equal(data.bancoConectado, true);
  });

  it('Seed populou tipos_material (5 categorias) e pontos_coleta (Fortaleza)', async () => {
    const materiais = await query('SELECT slug FROM tipos_material ORDER BY slug');
    assert.equal(materiais.rows.length, 5);

    const pontos = await query('SELECT nome FROM pontos_coleta');
    assert.ok(pontos.rows.length >= 5);
  });
});

describe('RF01 — Cadastro de Usuários e Hash de Senha', () => {
  it('Rejeita dados inválidos com 400 (RNF06)', async () => {
    const { status, data } = await reqJson('/auth/register', {
      method: 'POST',
      body: { nome: 'Ab', email: 'invalido', senha: '123', perfil: 'ADMIN' },
    });

    assert.equal(status, 400);
    assert.ok(data.detalhes.nome);
    assert.ok(data.detalhes.email);
    assert.ok(data.detalhes.senha);
    assert.ok(data.detalhes.perfil);
  });

  it('Cadastra MORADOR com 201 e armazena senha como hash bcrypt (nunca texto puro)', async () => {
    const { status, data } = await reqJson('/auth/register', {
      method: 'POST',
      body: {
        nome: 'Maria Moradora',
        email: moradorEmail,
        senha: 'senhaSegura123',
        perfil: 'MORADOR',
      },
    });

    assert.equal(status, 201);
    assert.equal(data.usuario.perfil, 'MORADOR');
    assert.equal(data.usuario.senha_hash, undefined);
    moradorId = data.usuario.id;

    const dbRes = await query('SELECT senha_hash FROM usuarios WHERE email = $1', [moradorEmail]);
    const hash = dbRes.rows[0].senha_hash;
    assert.notEqual(hash, 'senhaSegura123');
    assert.match(hash, /^\$2[aby]\$/);
  });

  it('Cadastra CATADOR com 201', async () => {
    const { status, data } = await reqJson('/auth/register', {
      method: 'POST',
      body: {
        nome: 'João Catador',
        email: catadorEmail,
        senha: 'senhaSegura123',
        perfil: 'CATADOR',
      },
    });

    assert.equal(status, 201);
    assert.equal(data.usuario.perfil, 'CATADOR');
    catadorId = data.usuario.id;
  });

  it('Rejeita e-mail duplicado com 409', async () => {
    const { status } = await reqJson('/auth/register', {
      method: 'POST',
      body: {
        nome: 'Maria Duplicada',
        email: moradorEmail,
        senha: 'senhaSegura123',
        perfil: 'MORADOR',
      },
    });

    assert.equal(status, 409);
  });
});

describe('RF02 — Login e Emissão de Token JWT', () => {
  it('Retorna 401 para senha incorreta', async () => {
    const { status } = await reqJson('/auth/login', {
      method: 'POST',
      body: { email: moradorEmail, senha: 'senhaErrada' },
    });
    assert.equal(status, 401);
  });

  it('Retorna 200 e JWT com id, perfil e exp para MORADOR', async () => {
    const { status, data } = await reqJson('/auth/login', {
      method: 'POST',
      body: { email: moradorEmail, senha: 'senhaSegura123' },
    });

    assert.equal(status, 200);
    assert.ok(data.token);
    moradorToken = data.token;

    const decoded = jwt.verify(moradorToken, env.JWT_SECRET);
    assert.equal(decoded.id, data.usuario.id);
    assert.equal(decoded.perfil, 'MORADOR');
    assert.equal(decoded.nome, undefined);
    assert.equal(decoded.email, undefined);
    assert.deepEqual(Object.keys(decoded).sort(), ['exp', 'iat', 'id', 'perfil']);
    assert.ok(decoded.exp > decoded.iat);
  });

  it('Retorna 200 e JWT com perfil CATADOR', async () => {
    const { status, data } = await reqJson('/auth/login', {
      method: 'POST',
      body: { email: catadorEmail, senha: 'senhaSegura123' },
    });

    assert.equal(status, 200);
    catadorToken = data.token;

    const decoded = jwt.verify(catadorToken, env.JWT_SECRET);
    assert.equal(decoded.perfil, 'CATADOR');
  });
});

describe('RF03 e RF04 — Logout e Proteção de Rotas por Autenticação e Perfil', () => {
  it('Retorna 401 quando token está ausente', async () => {
    const { status } = await reqJson('/auth/me');
    assert.equal(status, 401);
  });

  it('Retorna 401 quando token é inválido', async () => {
    const { status } = await reqJson('/auth/me', { token: 'token.invalido.aqui' });
    assert.equal(status, 401);
  });

  it('Retorna 401 quando token está expirado', async () => {
    const tokenExpirado = jwt.sign({ id: 1, perfil: 'MORADOR' }, env.JWT_SECRET, {
      expiresIn: '-1s',
    });
    const { status } = await reqJson('/auth/me', { token: tokenExpirado });
    assert.equal(status, 401);
  });

  it('Retorna 200 em GET /api/auth/me com token válido', async () => {
    const { status, data } = await reqJson('/auth/me', { token: moradorToken });
    assert.equal(status, 200);
    assert.equal(data.usuario.email, moradorEmail);
  });

  it('Retorna 403 quando MORADOR tenta aceitar coleta (rota exclusiva de CATADOR)', async () => {
    const { status } = await reqJson('/coletas/1/aceitar', {
      method: 'PATCH',
      token: moradorToken,
    });
    assert.equal(status, 403);
  });

  it('Retorna 403 quando CATADOR tenta agendar coleta (rota exclusiva de MORADOR)', async () => {
    const { status } = await reqJson('/coletas', {
      method: 'POST',
      token: catadorToken,
      body: {},
    });
    assert.equal(status, 403);
  });

  it('Permite acesso ao perfil correto nas rotas protegidas (sem 401/403)', async () => {
    const resMorador = await reqJson('/coletas', {
      method: 'POST',
      token: moradorToken,
      body: {},
    });
    assert.ok(![401, 403].includes(resMorador.status));

    // Rota de leitura do Módulo 3 (já implementada): não altera dados
    const resCatador = await reqJson('/coletas/disponiveis', { token: catadorToken });
    assert.equal(resCatador.status, 200);
  });

  it('RF03 — POST /api/auth/logout retorna 200 com token válido', async () => {
    const { status } = await reqJson('/auth/logout', {
      method: 'POST',
      token: moradorToken,
    });
    assert.equal(status, 200);
  });
});

describe('Integridade no Banco de Dados (constraints e índices)', () => {
  it('Banco garante unicidade de e-mail case-insensitive mesmo inserindo direto no SQL', async () => {
    await assert.rejects(
      () =>
        query(
          `INSERT INTO usuarios (nome, email, senha_hash, perfil)
           VALUES ($1, $2, $3, $4)`,
          ['Duplicado Case', moradorEmail.toUpperCase(), '$2b$10$hashfake', 'MORADOR']
        ),
      (err) => err.code === '23505'
    );
  });

  it('CHECK impede coleta ACEITA ou CONCLUIDA sem catador_id', async () => {
    await assert.rejects(
      () =>
        query(
          `INSERT INTO coletas (morador_id, catador_id, endereco, bairro, data_hora_preferida, status)
           VALUES ($1, NULL, 'Rua A, 100', 'Benfica', NOW(), 'ACEITA')`,
          [moradorId]
        ),
      (err) => err.code === '23514'
    );

    await assert.rejects(
      () =>
        query(
          `INSERT INTO coletas (morador_id, catador_id, endereco, bairro, data_hora_preferida, status)
           VALUES ($1, NULL, 'Rua A, 100', 'Benfica', NOW(), 'CONCLUIDA')`,
          [moradorId]
        ),
      (err) => err.code === '23514'
    );

    await assert.rejects(
      () =>
        query(
          `INSERT INTO coletas (morador_id, catador_id, endereco, bairro, data_hora_preferida, status)
           VALUES ($1, $2, 'Rua A, 100', 'Benfica', NOW(), 'PENDENTE')`,
          [moradorId, catadorId]
        ),
      (err) => err.code === '23514'
    );
  });

  it('ON DELETE RESTRICT em catador_id impede apagar catador com coletas registradas (RF11)', async () => {
    await query(
      `INSERT INTO coletas (morador_id, catador_id, endereco, bairro, data_hora_preferida, status)
       VALUES ($1, $2, 'Rua B, 200', 'Aldeota', NOW(), 'ACEITA')`,
      [moradorId, catadorId]
    );

    await assert.rejects(
      () => query('DELETE FROM usuarios WHERE id = $1', [catadorId]),
      (err) => err.code === '23503'
    );
  });
});
