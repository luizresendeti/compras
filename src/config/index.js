module.exports = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET || 'segredo-de-desenvolvimento-troque-em-producao',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  logLevel: process.env.LOG_LEVEL || 'debug',
  logToFile: process.env.LOG_TO_FILE !== 'false',
};
