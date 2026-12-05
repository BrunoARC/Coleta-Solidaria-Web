function notFoundHandler(req, res) {
  return res.status(404).json({
    erro: `Rota não encontrada: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  // JSON malformado no corpo da requisição
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      erro: 'Corpo da requisição em JSON inválido.',
    });
  }

  // Violação de unicidade no PostgreSQL (ex.: e-mail duplicado)
  if (err.code === '23505') {
    return res.status(409).json({
      erro: 'Registro duplicado. Já existe um cadastro com esses dados.',
    });
  }

  console.error('Erro interno no servidor:', err);
  return res.status(500).json({
    erro: 'Erro interno do servidor.',
  });
}

module.exports = { notFoundHandler, errorHandler };
