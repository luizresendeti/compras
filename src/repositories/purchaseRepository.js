const { tables, nextId } = require('../database/memory');
const purchaseModel = require('../models/purchaseModel');
const { createLogger } = require('../utils/logger');

const log = createLogger('repository', 'PurchaseRepository');

function findByUserId(userId) {
  log.debug('findByUserId', { userId });
  return [...tables.purchases.values()].filter((p) => p.userId === userId);
}

function findById(id) {
  log.debug('findById', { id });
  return tables.purchases.get(id) || null;
}

function create(data) {
  const purchase = purchaseModel.create({ ...data, id: nextId('purchases') });
  tables.purchases.set(purchase.id, purchase);
  log.info('Compra persistida', { id: purchase.id, userId: purchase.userId, total: purchase.total });
  return purchase;
}

module.exports = { findByUserId, findById, create };
