const { tables, nextId } = require('../database/memory');
const userModel = require('../models/userModel');
const { createLogger } = require('../utils/logger');

const log = createLogger('repository', 'UserRepository');

function findById(id) {
  log.debug('findById', { id });
  return tables.users.get(id) || null;
}

function findByEmail(email) {
  const normalized = String(email).toLowerCase();
  log.debug('findByEmail', { email: normalized });
  for (const user of tables.users.values()) {
    if (user.email === normalized) return user;
  }
  return null;
}

function create(data) {
  const user = userModel.create({ ...data, id: nextId('users') });
  tables.users.set(user.id, user);
  log.info('Usuário persistido', { id: user.id, email: user.email });
  return user;
}

module.exports = { findById, findByEmail, create };
