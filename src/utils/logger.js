const fs = require('fs');
const path = require('path');
const config = require('../config');

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const LOG_DIR = path.join(__dirname, '..', '..', 'logs');

if (config.logToFile && !fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

function write(level, layer, message, meta) {
  if (LEVELS[level] < LEVELS[config.logLevel]) return;

  const entry = { timestamp: new Date().toISOString(), level, layer, message };
  if (meta !== undefined) entry.meta = meta;

  const line = JSON.stringify(entry);
  (level === 'error' ? console.error : console.log)(line);

  if (config.logToFile) {
    // Um arquivo por camada (ex.: logs/service.log) + um consolidado (logs/app.log)
    fs.appendFile(path.join(LOG_DIR, `${layer}.log`), line + '\n', () => {});
    fs.appendFile(path.join(LOG_DIR, 'app.log'), line + '\n', () => {});
  }
}

/**
 * Cria um logger vinculado a uma camada da aplicação.
 * Camadas usadas: server, controller, middleware, service, model, repository.
 */
function createLogger(layer, context) {
  const prefix = context ? `[${context}] ` : '';
  return {
    debug: (msg, meta) => write('debug', layer, prefix + msg, meta),
    info: (msg, meta) => write('info', layer, prefix + msg, meta),
    warn: (msg, meta) => write('warn', layer, prefix + msg, meta),
    error: (msg, meta) => write('error', layer, prefix + msg, meta),
  };
}

module.exports = { createLogger };
