const path = require('path');
const dotenv = require('dotenv');

// Carrega o arquivo .env na raiz do repositório (compartilhado com docker-compose.yml)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
// Fallback opcional caso exista um .env específico dentro de backend/
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  PORT: Number(process.env.PORT) || 3001,
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: Number(process.env.DB_PORT) || 5432,
  POSTGRES_USER: process.env.POSTGRES_USER || 'coleta',
  POSTGRES_PASSWORD: process.env.POSTGRES_PASSWORD || '',
  POSTGRES_DB: process.env.POSTGRES_DB || 'coleta_solidaria',
  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
};

function validarVariaveisObrigatorias() {
  const faltando = [];

  if (!env.JWT_SECRET) {
    faltando.push('JWT_SECRET');
  }
  if (!env.POSTGRES_USER) {
    faltando.push('POSTGRES_USER');
  }
  if (!env.POSTGRES_DB) {
    faltando.push('POSTGRES_DB');
  }

  if (faltando.length > 0) {
    throw new Error(
      `Variáveis de ambiente obrigatórias não configuradas no .env: ${faltando.join(', ')}`
    );
  }
}

module.exports = { env, validarVariaveisObrigatorias };
