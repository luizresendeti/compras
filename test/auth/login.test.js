const { request } = require('../helpers/api');
const { login } = require('../helpers/auth');
const { expectContract } = require('../helpers/schema');
const { user, wrongPassword } = require('../helpers/env');

describe('POST /auth/login', () => {
  const check = (res, status) => expectContract(res, 'POST', '/auth/login', status);

  it('200 - login com credenciais válidas', async () => {
    check(await login(), 200);
  });

  it('400 - corpo vazio', async () => {
    check(await request('POST', '/auth/login', { body: {} }), 400);
  });

  it('401 - senha errada', async () => {
    check(await login(user.email, wrongPassword), 401);
  });
});
