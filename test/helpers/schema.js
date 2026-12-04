const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const { expect } = require('chai');
const swagger = require('../../swagger.json');

// strict: false porque o OpenAPI usa palavras-chave fora do JSON Schema (ex.: example).
const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
ajv.addSchema(swagger, 'swagger');

const escape = (part) => encodeURIComponent(String(part).replace(/~/g, '~0').replace(/\//g, '~1'));

function responseSchema(method, route, status) {
  let parts = ['paths', route, method.toLowerCase(), 'responses', String(status)];
  const response = parts.reduce((node, key) => node?.[key], swagger);
  if (!response) throw new Error(`Swagger não documenta ${method} ${route} ${status}`);
  if (response.$ref) parts = response.$ref.slice(2).split('/');
  parts.push('content', 'application/json', 'schema');
  return ajv.getSchema(`swagger#/${parts.map(escape).join('/')}`);
}

// Confere status, Content-Type e o corpo contra o schema documentado no Swagger.
function expectContract(res, method, route, status) {
  expect(res.status, 'status code').to.equal(status);
  expect(res.contentType, 'Content-Type').to.include('application/json');
  const validate = responseSchema(method, route, status);
  expect(validate, 'schema no Swagger').to.be.a('function');
  validate(res.body);
  expect(validate.errors || [], `corpo fora do schema: ${ajv.errorsText(validate.errors)}`).to.be.empty;
}

module.exports = { expectContract };
