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

module.exports = { pool, query, testarConexao };
