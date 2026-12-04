const { expect } = require('chai');
const { request } = require('./api');
const { user } = require('./env');

function login(email = user.email, password = user.password) {
  return request('POST', '/auth/login', { body: { email, password } });
}

async function getToken() {
  const res = await login();
  expect(res.status, 'preparação: login').to.equal(200);
  expect(res.body.token, 'preparação: token').to.be.a('string').and.not.empty;
  return res.body.token;
}

module.exports = { login, getToken };
