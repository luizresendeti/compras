const { request } = require('../helpers/api');
const { getToken } = require('../helpers/auth');
const { expectContract } = require('../helpers/schema');
const data = require('../data/products.json');

describe('Produtos', () => {
  let token;
  before(async () => {
    token = await getToken();
  });

  describe('GET /products', () => {
    const check = (res, status) => expectContract(res, 'GET', '/products', status);

    it('200 - lista os produtos', async () => {
      check(await request('GET', '/products', { token }), 200);
    });

    it('401 - sem token', async () => {
      check(await request('GET', '/products'), 401);
    });
  });

  describe('GET /products/{id}', () => {
    const get = (id, options) => request('GET', `/products/${id}`, options);
    const check = (res, status) => expectContract(res, 'GET', '/products/{id}', status);

    it('200 - produto existente', async () => {
      check(await get(data.existingId, { token }), 200);
    });

    it('400 - id inválido', async () => {
      check(await get(data.invalidId, { token }), 400);
    });

    it('401 - sem token', async () => {
      check(await get(data.existingId), 401);
    });

    it('404 - produto inexistente', async () => {
      check(await get(data.unknownId, { token }), 404);
    });
  });
});
