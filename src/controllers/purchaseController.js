const { Router } = require('express');
const purchaseService = require('../services/purchaseService');
const { authenticate } = require('../middlewares/authMiddleware');
const { BadRequestError } = require('../utils/errors');
const { createLogger } = require('../utils/logger');

const router = Router();
const log = createLogger('controller', 'PurchaseController');

// POST /purchases - realiza uma compra
router.post('/purchases', authenticate, (req, res) => {
  log.info('POST /purchases', { userId: req.user.id });
  const purchase = purchaseService.create(req.user.id, (req.body || {}).items);
  res.status(201).json(purchase);
});

// GET /purchases - lista as compras do usuário autenticado
router.get('/purchases', authenticate, (req, res) => {
  log.info('GET /purchases', { userId: req.user.id });
  res.json(purchaseService.listByUser(req.user.id));
});

// GET /purchases/:id - detalhe de uma compra do usuário autenticado
router.get('/purchases/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new BadRequestError('id deve ser um inteiro');
  log.info('GET /purchases/:id', { userId: req.user.id, id });
  res.json(purchaseService.getByIdForUser(id, req.user.id));
});

module.exports = router;
