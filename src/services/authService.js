const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const userModel = require('../models/userModel');
const { BadRequestError, ConflictError, UnauthorizedError } = require('../utils/errors');
const { createLogger } = require('../utils/logger');

const log = createLogger('service', 'AuthService');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

async function register({ name, email, password }) {
  log.info('Tentativa de cadastro', { email });

  const problems = [];
  if (!name || typeof name !== 'string' || !name.trim()) problems.push('name é obrigatório');
  if (!email || !EMAIL_REGEX.test(email)) problems.push('email inválido');
  if (!password || typeof password !== 'string' || password.length < 6) {
    problems.push('password deve ter ao menos 6 caracteres');
  }
  if (problems.length) {
    log.warn('Cadastro rejeitado: dados inválidos', { problems });
    throw new BadRequestError('Dados de cadastro inválidos', problems);
  }

  if (userRepository.findByEmail(email)) {
    log.warn('Cadastro rejeitado: e-mail já cadastrado', { email });
    throw new ConflictError('E-mail já cadastrado');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = userRepository.create({ name: name.trim(), email, passwordHash });
  log.info('Usuário cadastrado', { id: user.id });
  return userModel.toPublic(user);
}

async function login({ email, password }) {
  log.info('Tentativa de login', { email });

  if (!email || !password) {
    log.warn('Login rejeitado: e-mail ou senha ausentes');
    throw new BadRequestError('email e password são obrigatórios');
  }

  const user = userRepository.findByEmail(email);
  // Mesma mensagem para usuário inexistente e senha errada (evita enumeração de usuários)
  const valid = user && (await bcrypt.compare(String(password), user.passwordHash));
  if (!valid) {
    log.warn('Login rejeitado: credenciais inválidas', { email });
    throw new UnauthorizedError('Credenciais inválidas');
  }

  log.info('Login realizado', { id: user.id });
  return { token: signToken(user), tokenType: 'Bearer', expiresIn: config.jwtExpiresIn, user: userModel.toPublic(user) };
}

function verifyToken(token) {
  try {
    return jwt.verify(token, config.jwtSecret);
  } catch (err) {
    log.warn('Token inválido ou expirado', { reason: err.message });
    throw new UnauthorizedError('Token inválido ou expirado');
  }
}

function getUserById(id) {
  const user = userRepository.findById(id);
  return user ? userModel.toPublic(user) : null;
}

module.exports = { register, login, verifyToken, getUserById };
