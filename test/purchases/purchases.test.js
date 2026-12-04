const { expect } = require('chai');
const { request } = require('../helpers/api');
const { getToken } = require('../helpers/auth');
const { expectContract } = require('../helpers/schema');
const data = require('../data/purchases.json');

describe('Compras', () => {
  let token;
  before(async () => {
    token = await getToken();
  });

  describe('POST /purchases', () => {
    const buy = (body, auth = token) => request('POST', '/purchases', { token: auth, body });
    const check = (res, status) => expectContract(res, 'POST', '/purchases', status);

    it('201 - realiza uma compra', async () => {
      check(await buy(data.valid), 201);
    });

    it('400 - lista de itens vazia', async () => {
      check(await buy(data.empty), 400);
    });

    it('401 - sem token', async () => {
      check(await buy(data.valid, null), 401);
    });

    it('404 - produto inexistente', async () => {
      check(await buy(data.unknownProduct), 404);
    });

    it('409 - estoque insuficiente', async () => {
      check(await buy(data.insufficientStock), 409);
    });
  });

  describe('GET /purchases', () => {
    const check = (res, status) => expectContract(res, 'GET', '/purchases', status);

    it('200 - lista as compras do usuário', async () => {
      check(await request('GET', '/purchases', { token }), 200);
    });

    it('401 - sem token', async () => {
      check(await request('GET', '/purchases'), 401);
    });
  });

  describe('GET /purchases/{id}', () => {
    const get = (id, options) => request('GET', `/purchases/${id}`, options);
    const check = (res, status) => expectContract(res, 'GET', '/purchases/{id}', status);
    let purchaseId;

    before(async () => {
      const res = await request('POST', '/purchases', { token, body: data.valid });
      expect(res.status, 'preparação: criar compra').to.equal(201);
      purchaseId = res.body.id;
    });

    it('200 - compra existente', async () => {
      check(await get(purchaseId, { token }), 200);
    });

    it('400 - id inválido', async () => {
      check(await get(data.invalidId, { token }), 400);
    });

    it('401 - sem token', async () => {
      check(await get(purchaseId), 401);
    });

    it('404 - compra inexistente', async () => {
      check(await get(data.unknownId, { token }), 404);
    });
  });
});
