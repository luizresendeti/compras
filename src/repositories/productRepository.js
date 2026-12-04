const { tables, nextId } = require('../database/memory');
const productModel = require('../models/productModel');
const { createLogger } = require('../utils/logger');

const log = createLogger('repository', 'ProductRepository');

function findAll() {
  log.debug('findAll');
  return [...tables.products.values()];
}

function findById(id) {
  log.debug('findById', { id });
  return tables.products.get(id) || null;
}

function create(data) {
  const product = productModel.create({ ...data, id: nextId('products') });
  tables.products.set(product.id, product);
  log.info('Produto persistido', { id: product.id, name: product.name });
  return product;
}

function updateStock(id, newStock) {
  const product = tables.products.get(id);
  if (!product) return null;
  product.stock = newStock;
  log.info('Estoque atualizado', { id, stock: newStock });
  return product;
}

module.exports = { findAll, findById, create, updateStock };
