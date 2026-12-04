const { createLogger } = require('../utils/logger');

const log = createLogger('middleware', 'RequestLogger');

function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    log[level](`${req.method} ${req.originalUrl} -> ${res.statusCode}`, {
      durationMs: Math.round(ms * 100) / 100,
      userId: req.user ? req.user.id : undefined,
    });
  });
  next();
}

module.exports = requestLogger;
