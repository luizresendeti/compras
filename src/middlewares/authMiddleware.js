const authService = require('../services/authService');
const { UnauthorizedError } = require('../utils/errors');
const { createLogger } = require('../utils/logger');

const log = createLogger('middleware', 'AuthMiddleware');

/** Exige header "Authorization: Bearer <token>" e popula req.user. */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    log.warn('Requisição sem token Bearer', { path: req.originalUrl });
    throw new UnauthorizedError('Token de autenticação ausente');
  }

  const payload = authService.verifyToken(token);
  const user = authService.getUserById(payload.sub);
  if (!user) {
    log.warn('Token de usuário inexistente', { sub: payload.sub });
    throw new UnauthorizedError('Usuário do token não existe mais');
  }

  req.user = user;
  log.debug('Requisição autenticada', { userId: user.id });
  next();
}

module.exports = { authenticate };
