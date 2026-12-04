const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');
const productRepository = require('../repositories/productRepository');
const purchaseService = require('../services/purchaseService');
const { createLogger } = require('../utils/logger');

const log = createLogger('server', 'Seed');

/** Dados de teste (a senha de todos os usuários de teste está no README). */
function seed() {
  const users = [
    { name: 'Alice Silva', email: 'alice@example.com', password: 'senha123' },
    { name: 'Bruno Souza', email: 'bruno@example.com', password: 'senha456' },
    { name: 'Carla Lima', email: 'carla@example.com', password: 'senha789' },
  ].map(({ password, ...u }) =>
    userRepository.create({ ...u, passwordHash: bcrypt.hashSync(password, 10) })
  );

  const products = [
    { name: 'Arroz 5kg', description: 'Arroz branco tipo 1', price: 29.9, stock: 100 },
    { name: 'Feijão 1kg', description: 'Feijão carioca', price: 8.5, stock: 150 },
    { name: 'Café 500g', description: 'Café torrado e moído', price: 18.75, stock: 80 },
    { name: 'Leite 1L', description: 'Leite integral UHT', price: 4.99, stock: 200 },
    { name: 'Macarrão 500g', description: 'Espaguete', price: 5.49, stock: 120 },
    { name: 'Azeite 500ml', description: 'Azeite de oliva extra virgem', price: 39.9, stock: 30 },
    { name: 'Sabão em pó 1kg', description: 'Sabão em pó para roupas', price: 12.9, stock: 60 },
    { name: 'Produto quase esgotado', description: 'Útil para testar estoque insuficiente', price: 9.99, stock: 2 },
  ].map((p) => productRepository.create(p));

  // Compras de teste passam pelo service para também baixar o estoque
  purchaseService.create(users[0].id, [
    { productId: products[0].id, quantity: 2 },
    { productId: products[2].id, quantity: 1 },
  ]);
  purchaseService.create(users[0].id, [{ productId: products[3].id, quantity: 6 }]);
  purchaseService.create(users[1].id, [
    { productId: products[1].id, quantity: 3 },
    { productId: products[4].id, quantity: 2 },
    { productId: products[5].id, quantity: 1 },
  ]);

  log.info('Dados de teste carregados', { users: users.length, products: products.length, purchases: 3 });
}

module.exports = { seed };
