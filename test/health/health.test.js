const { request } = require('../helpers/api');
const { expectContract } = require('../helpers/schema');

describe('GET /health', () => {
  it('200 - API saudável', async () => {
    expectContract(await request('GET', '/health'), 'GET', '/health', 200);
  });
});
