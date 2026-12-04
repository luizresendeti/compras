/**
 * Model de compra.
 * items: [{ productId, name, unitPrice, quantity, subtotal }]
 * (nome e preço são "congelados" no momento da compra)
 */
function create({ id, userId, items, createdAt }) {
  const total = round(items.reduce((sum, item) => sum + item.subtotal, 0));
  return {
    id,
    userId,
    items,
    total,
    status: 'CONFIRMED',
    createdAt: createdAt || new Date().toISOString(),
  };
}

function round(value) {
  return Math.round(value * 100) / 100;
}

module.exports = { create, round };
