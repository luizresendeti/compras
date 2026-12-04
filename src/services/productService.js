const productRepository = require('../repositories/productRepository');
const { NotFoundError } = require('../utils/errors');
const { createLogger } = require('../utils/logger');

const log = createLogger('service', 'ProductService');

function list() {
  const products = productRepository.findAll();
  log.info('Produtos listados', { count: products.length });
  return products;
}

function getById(id) {
  const product = productRepository.findById(id);
  if (!product) {
    log.warn('Produto não encontrado', { id });
    throw new NotFoundError(`Produto ${id} não encontrado`);
  }
  return product;
}

module.exports = { list, getById };
