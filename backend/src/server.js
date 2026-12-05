const { env, validarVariaveisObrigatorias } = require('./config/env');
const { testarConexao } = require('./config/database');
const app = require('./app');

async function iniciarServidor() {
  try {
    validarVariaveisObrigatorias();

    const agora = await testarConexao();
    console.log(`Conectado ao PostgreSQL (${env.POSTGRES_DB}) em ${agora}`);

    app.listen(env.PORT, () => {
      console.log(`API Coleta Solidária rodando em http://localhost:${env.PORT}`);
    });
  } catch (err) {
    console.error('Falha ao iniciar o servidor:', err.message);
    process.exit(1);
  }
}

iniciarServidor();
