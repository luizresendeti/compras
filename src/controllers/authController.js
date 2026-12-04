const { Router } = require('express');
const authService = require('../services/authService');
const { createLogger } = require('../utils/logger');

const router = Router();
const log = createLogger('controller', 'AuthController');

// POST /auth/register - cadastro de usuário
router.post('/auth/register', async (req, res) => {
  log.info('POST /auth/register');
  const user = await authService.register(req.body || {});
  res.status(201).json(user);
});

// POST /auth/login - login de usuário (retorna o token JWT)
router.post('/auth/login', async (req, res) => {
  log.info('POST /auth/login');
  const result = await authService.login(req.body || {});
  res.json(result);
});

module.exports = router;
