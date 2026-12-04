const { request } = require('../helpers/api');
const { expectContract } = require('../helpers/schema');
const { user, newUserPassword } = require('../helpers/env');
const { newUser } = require('../data/auth.json');

describe('POST /auth/register', () => {
  const register = (body) => request('POST', '/auth/register', { body });
  const check = (res, status) => expectContract(res, 'POST', '/auth/register', status);

  it('201 - cadastra um usuário novo', async () => {
    const email = `${newUser.emailPrefix}.${Date.now()}@${newUser.emailDomain}`;
    check(await register({ name: newUser.name, email, password: newUserPassword }), 201);
  });

  it('400 - corpo vazio', async () => {
    check(await register({}), 400);
  });

  it('409 - e-mail já cadastrado', async () => {
    check(await register(user), 409);
  });
});
