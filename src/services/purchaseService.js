const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const { round } = require('../models/purchaseModel');
const { BadRequestError, ConflictError, NotFoundError } = require('../utils/errors');
const { createLogger } = require('../utils/logger');

const log = createLogger('service', 'PurchaseService');

/**
 * Cria uma compra para o usuário.
 * @param {number} userId
 * @param {Array<{productId:number, quantity:number}>} items
 */
function create(userId, items) {
  log.info('Iniciando compra', { userId, items });

  if (!Array.isArray(items) || items.length === 0) {
    log.warn('Compra rejeitada: lista de itens vazia ou inválida', { userId });
    throw new BadRequestError('items deve ser uma lista com ao menos um item');
  }

  // Valida formato e consolida produtos repetidos somando as quantidades
  const requested = new Map();
  const problems = [];
  items.forEach((item, index) => {
    const productId = Number(item && item.productId);
    const quantity = Number(item && item.quantity);
    if (!Number.isInteger(productId) || productId <= 0) problems.push(`items[${index}].productId inválido`);
    if (!Number.isInteger(quantity) || quantity <= 0) problems.push(`items[${index}].quantity deve ser inteiro > 0`);
    if (Number.isInteger(productId) && Number.isInteger(quantity) && productId > 0 && quantity > 0) {
      requested.set(productId, (requested.get(productId) || 0) + quantity);
    }
  });
  if (problems.length) {
    log.warn('Compra rejeitada: itens inválidos', { userId, problems });
    throw new BadRequestError('Itens da compra inválidos', problems);
  }

  // Valida existência e estoque de TODOS os itens antes de alterar qualquer coisa
  const lines = [];
  const missing = [];
  const insufficient = [];
  for (const [productId, quantity] of requested) {
    const product = productRepository.findById(productId);
    if (!product) {
      missing.push(`Produto ${productId} não encontrado`);
      continue;
    }
    if (product.stock < quantity) {
      insufficient.push(`Estoque insuficiente para "${product.name}": solicitado ${quantity}, disponível ${product.stock}`);
      continue;
    }
    lines.push({
      productId,
      name: product.name,
      unitPrice: product.price,
      quantity,
      subtotal: round(product.price * quantity),
      newStock: product.stock - quantity,
    });
  }

  if (missing.length) {
    log.warn('Compra rejeitada: produto inexistente', { userId, missing });
    throw new NotFoundError(missing.join('; '));
  }
  if (insufficient.length) {
    log.warn('Compra rejeitada: estoque insuficiente', { userId, insufficient });
    throw new ConflictError('Estoque insuficiente', insufficient);
  }

  // Tudo válido: baixa o estoque e registra a compra
  lines.forEach((line) => productRepository.updateStock(line.productId, line.newStock));
  const purchase = purchaseRepository.create({
    userId,
    items: lines.map(({ newStock, ...item }) => item),
  });

  log.info('Compra realizada', { purchaseId: purchase.id, userId, total: purchase.total });
  return purchase;
}

function listByUser(userId) {
  const purchases = purchaseRepository.findByUserId(userId);
  log.info('Compras do usuário listadas', { userId, count: purchases.length });
  return purchases;
}

function getByIdForUser(id, userId) {
  const purchase = purchaseRepository.findById(id);
  // Compra de outro usuário é tratada como inexistente (não revela que existe)
  if (!purchase || purchase.userId !== userId) {
    log.warn('Compra não encontrada para o usuário', { id, userId });
    throw new NotFoundError(`Compra ${id} não encontrada`);
  }
  return purchase;
}

module.exports = { create, listByUser, getByIdForUser };
