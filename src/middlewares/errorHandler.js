const { AppError, NotFoundError } = require('../utils/errors');
const { createLogger } = require('../utils/logger');

const log = createLogger('middleware', 'ErrorHandler');

function notFoundHandler(req, res, next) {
  next(new NotFoundError(`Rota ${req.method} ${req.originalUrl} não encontrada`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // JSON malformado no body
  if (err.type === 'entity.parse.failed') {
    log.warn('JSON inválido no corpo da requisição', { path: req.originalUrl });
    return res.status(400).json({ error: 'JSON inválido no corpo da requisição' });
  }

  if (err instanceof AppError) {
    log.warn(`${err.name}: ${err.message}`, { path: req.originalUrl, status: err.statusCode });
    const body = { error: err.message };
    if (err.details) body.details = err.details;
    return res.status(err.statusCode).json(body);
  }

  log.error('Erro não tratado', { path: req.originalUrl, message: err.message, stack: err.stack });
  return res.status(500).json({ error: 'Erro interno do servidor' });
}

module.exports = { errorHandler, notFoundHandler };
