const { Pool } = require('pg');
const { env } = require('./env');

const pool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.POSTGRES_USER,
  password: env.POSTGRES_PASSWORD,
  database: env.POSTGRES_DB,
});

pool.on('error', (err) => {
  console.error('Erro inesperado no pool do PostgreSQL:', err.message);
});

async function query(text, params) {
  return pool.query(text, params);
}

async function testarConexao() {
  const result = await pool.query('SELECT NOW() AS agora');
  return result.rows[0].agora;
}

/**
 * Executa `callback(client)` dentro de uma transação (BEGIN/COMMIT).
 * Em caso de erro faz ROLLBACK e repassa a exceção. O client é sempre liberado.
 */
async function transacao(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const resultado = await callback(client);
    await client.query('COMMIT');
    return resultado;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, testarConexao, transacao };
