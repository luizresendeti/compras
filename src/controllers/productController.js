const { Router } = require('express');
const productService = require('../services/productService');
const { authenticate } = require('../middlewares/authMiddleware');
const { BadRequestError } = require('../utils/errors');
const { createLogger } = require('../utils/logger');

const router = Router();
const log = createLogger('controller', 'ProductController');

// GET /products - lista produtos
router.get('/products', authenticate, (req, res) => {
  log.info('GET /products', { userId: req.user.id });
  res.json(productService.list());
});

// GET /products/:id - detalhe de um produto
router.get('/products/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new BadRequestError('id deve ser um inteiro');
  log.info('GET /products/:id', { userId: req.user.id, id });
  res.json(productService.getById(id));
});

module.exports = router;
