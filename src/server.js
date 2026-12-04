const app = require('./app');
const config = require('./config');
const { seed } = require('./database/seed');
const { createLogger } = require('./utils/logger');

const log = createLogger('server', 'Server');

seed();

const server = app.listen(config.port, () => {
  log.info(`API de compras no ar em http://localhost:${config.port}`, {
    docs: `http://localhost:${config.port}/docs`,
    health: `http://localhost:${config.port}/health`,
  });
});

process.on('unhandledRejection', (reason) => log.error('unhandledRejection', { reason: String(reason) }));
process.on('uncaughtException', (err) => {
  log.error('uncaughtException', { message: err.message, stack: err.stack });
  process.exit(1);
});

function shutdown(signal) {
  log.info(`Recebido ${signal}, encerrando`);
  server.close(() => process.exit(0));
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
