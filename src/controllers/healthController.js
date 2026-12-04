const { Router } = require('express');
const { tables } = require('../database/memory');
const { createLogger } = require('../utils/logger');

const router = Router();
const log = createLogger('controller', 'HealthController');

router.get('/health', (req, res) => {
  const body = {
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database: {
      type: 'in-memory',
      users: tables.users.size,
      products: tables.products.size,
      purchases: tables.purchases.size,
    },
  };
  log.debug('Health check');
  res.json(body);
});

module.exports = router;
