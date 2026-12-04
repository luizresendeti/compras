// Teste de conformidade das respostas da API com os JSON Schemas do swagger.json.
// Uso: node testes-schema/testar-schemas.js   (API em http://localhost:3000)
// Atenção: o CT do 201 de registro cria um usuário e o do 201 de compra baixa estoque.
const fs = require('fs');
const path = require('path');
const spec = require('../swagger.json');

const BASE = 'http://localhost:3000';
const deref = (node) =>
  node && node.$ref ? deref(node.$ref.slice(2).split('/').reduce((o, k) => o[k], spec)) : node;

// Schema com todos os $ref resolvidos
const expand = (s) => {
  s = deref(s);
  if (Array.isArray(s)) return s.map(expand);
  if (!s || typeof s !== 'object') return s;
  return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, expand(v)]));
};

// Validador das palavras-chave de resposta usadas neste Swagger: type, properties,
// items, required e format. Qualquer outra palavra-chave interrompe a execução.
const KNOWN = ['type', 'properties', 'items', 'required', 'format', 'example', 'description'];
const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/i;
const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);

function validate(schema, value, at, errors, notes) {
  for (const k of Object.keys(schema)) {
    if (!KNOWN.includes(k)) throw new Error(`Palavra-chave não suportada: ${k}`);
  }
  const actual = typeOf(value);
  const ok = schema.type === 'integer' ? Number.isInteger(value) : actual === schema.type;
  if (schema.type && !ok) {
    errors.push(`${at}: esperado ${schema.type}, recebido ${actual}`);
    return;
  }
  if (schema.format === 'date-time' && (!DATE_TIME.test(value) || Number.isNaN(Date.parse(value)))) {
    errors.push(`${at}: não é um date-time válido`);
  } else if (schema.format && !['date-time', 'float'].includes(schema.format)) {
    throw new Error(`Formato não suportado: ${schema.format}`);
  }
  if (actual === 'array' && schema.items) {
    value.forEach((v, i) => validate(schema.items, v, `${at}[${i}]`, errors, notes));
  }
  if (actual === 'object') {
    for (const r of schema.required || []) {
      if (!(r in value)) errors.push(`${at}.${r}: campo obrigatório ausente`);
    }
    const props = schema.properties || {};
    const where = at.replace(/\[\d+\]/g, '[]');
    for (const [k, s] of Object.entries(props)) {
      if (k in value) validate(s, value[k], `${at}.${k}`, errors, notes);
      else notes.add(`${where}.${k}: descrito no schema, ausente na resposta (não é obrigatório)`);
    }
    for (const k of Object.keys(value)) {
      if (!(k in props)) notes.add(`${where}.${k}: presente na resposta, não descrito no schema`);
    }
  }
}

// Mascara senhas e tokens apenas no que vai para o relatório
const mask = (v) =>
  JSON.parse(JSON.stringify(v, (k, x) => (['password', 'token'].includes(k) && typeof x === 'string' ? '***' : x)));

async function send({ method, url, body, token }) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(BASE + url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, contentType: res.headers.get('content-type') || '', text: await res.text() };
}

async function main() {
  // Credenciais de teste publicadas no README
  const alice = { email: 'alice@example.com', password: 'senha123' };
  const login = await send({ method: 'POST', url: '/auth/login', body: alice });
  const token = JSON.parse(login.text).token;
  if (!token) throw new Error(`Falha no login de preparação (status ${login.status})`);

  const own = JSON.parse((await send({ method: 'GET', url: '/purchases', token })).text);
  const purchaseId = own[0].id;

  const newUser = { name: 'Teste Schema', email: `schema.${Date.now()}@example.com`, password: 'teste123' };
  const buy = (productId, quantity) => ({ items: [{ productId, quantity }] });

  // [operação (verbo + path do Swagger), status esperado, requisição]
  const cases = [
    ['GET /health', 200, { url: '/health' }],
    ['POST /auth/register', 201, { url: '/auth/register', body: newUser }],
    ['POST /auth/register', 400, { url: '/auth/register', body: {} }],
    ['POST /auth/register', 409, { url: '/auth/register', body: { ...newUser, email: alice.email } }],
    ['POST /auth/login', 200, { url: '/auth/login', body: alice }],
    ['POST /auth/login', 400, { url: '/auth/login', body: {} }],
    ['POST /auth/login', 401, { url: '/auth/login', body: { email: alice.email, password: 'incorreta' } }],
    ['GET /products', 200, { url: '/products', token }],
    ['GET /products', 401, { url: '/products' }],
    ['GET /products/{id}', 200, { url: '/products/1', token }],
    ['GET /products/{id}', 400, { url: '/products/abc', token }],
    ['GET /products/{id}', 401, { url: '/products/1' }],
    ['GET /products/{id}', 404, { url: '/products/9999', token }],
    ['POST /purchases', 201, { url: '/purchases', token, body: buy(1, 1) }],
    ['POST /purchases', 400, { url: '/purchases', token, body: { items: [] } }],
    ['POST /purchases', 401, { url: '/purchases', body: buy(1, 1) }],
    ['POST /purchases', 404, { url: '/purchases', token, body: buy(9999, 1) }],
    ['POST /purchases', 409, { url: '/purchases', token, body: buy(8, 9999) }],
    ['GET /purchases', 200, { url: '/purchases', token }],
    ['GET /purchases', 401, { url: '/purchases' }],
    ['GET /purchases/{id}', 200, { url: `/purchases/${purchaseId}`, token }],
    ['GET /purchases/{id}', 400, { url: '/purchases/abc', token }],
    ['GET /purchases/{id}', 401, { url: `/purchases/${purchaseId}` }],
    ['GET /purchases/{id}', 404, { url: '/purchases/9999', token }],
  ];

  // Garante que a lista cobre exatamente o que o Swagger documenta
  const documented = Object.entries(spec.paths).flatMap(([p, ops]) =>
    Object.entries(ops).flatMap(([m, op]) => Object.keys(op.responses).map((s) => `${m.toUpperCase()} ${p} ${s}`)));
  const planned = cases.map(([op, s]) => `${op} ${s}`);
  if (JSON.stringify([...documented].sort()) !== JSON.stringify([...planned].sort())) {
    throw new Error('A lista de casos não corresponde às respostas documentadas no Swagger');
  }

  const results = [];
  for (const [i, [operation, expected, req]] of cases.entries()) {
    const [method, route] = operation.split(' ');
    const response = deref(spec.paths[route][method.toLowerCase()].responses[expected]);
    const schema = expand(response.content['application/json'].schema);
    const res = await send({ method, ...req });
    const errors = [];
    const notes = new Set();
    let json;
    if (res.status !== expected) errors.push(`Status ${res.status} recebido, esperado ${expected}`);
    if (!res.contentType.includes('application/json')) errors.push(`Content-Type inesperado: ${res.contentType}`);
    try {
      json = JSON.parse(res.text);
      validate(schema, json, '$', errors, notes);
    } catch (e) {
      if (!(e instanceof SyntaxError)) throw e;
      errors.push('Corpo da resposta não é um JSON válido');
      json = res.text;
    }
    results.push({
      id: `CT${String(i + 1).padStart(2, '0')}`,
      operation, expected, status: res.status, contentType: res.contentType,
      request: { method, url: BASE + req.url, token: !!req.token, body: req.body },
      schema, json, errors, notes: [...notes],
    });
  }

  const block = (v) => '```json\n' + JSON.stringify(v, null, 2) + '\n```';
  const failed = results.filter((r) => r.errors.length);
  const md = [
    '# Relatório de testes de JSON Schema: API de Compras',
    '',
    `- Execução: ${new Date().toISOString()}`,
    `- Base: ${BASE}`,
    '- Especificação: `swagger.json` (raiz do projeto)',
    `- Resultado: **${results.length - failed.length} aprovados, ${failed.length} reprovados** de ${results.length}`,
    '',
    '## Critérios',
    '',
    '- Um teste por combinação de operação (verbo + endpoint) e status code documentado.',
    '- Reprova se o status for diferente do esperado, se o corpo não for JSON ou se violar o schema (`type`, `items`, `properties`, `required`, `format: date-time`).',
    '- Campos ausentes ou não descritos são registrados como observação, sem reprovar, pois os schemas de resposta não definem `required` nem `additionalProperties: false`.',
    '- Senhas e tokens aparecem como `***`; a validação usa o valor original.',
    '',
    '## Testes executados',
    '',
    '| ID | Operação | Status esperado | Status recebido | Resultado | Observações |',
    '|---|---|---|---|---|---|',
    ...results.map((r) => `| ${r.id} | ${r.operation} | ${r.expected} | ${r.status} | ${r.errors.length ? 'REPROVADO' : 'Aprovado'} | ${r.notes.length} |`),
    '',
    '## Detalhes',
    ...results.flatMap((r) => [
      '',
      `### ${r.id}: ${r.operation} → ${r.expected}`,
      '',
      '**1) Requisição enviada**',
      '',
      '```http',
      `${r.request.method} ${r.request.url}`,
      ...(r.request.token ? ['Authorization: Bearer ***'] : []),
      ...(r.request.body !== undefined ? ['Content-Type: application/json', '', JSON.stringify(mask(r.request.body), null, 2)] : []),
      '```',
      '',
      '**2) JSON Schema esperado**',
      '',
      block(r.schema),
      '',
      `**3) JSON recebido** (status ${r.status}, \`${r.contentType}\`)`,
      '',
      block(mask(r.json)),
      '',
      '**4) Possíveis erros identificados**',
      '',
      ...(r.errors.length ? r.errors.map((e) => `- ❌ ${e}`) : ['- Nenhum erro de conformidade.']),
      ...r.notes.map((n) => `- ⚠️ Observação: ${n}`),
    ]),
    '',
  ].join('\n');

  fs.writeFileSync(path.join(__dirname, 'relatorio.md'), md);
  for (const r of results) {
    console.log(r.id, r.operation, r.expected, r.status, r.errors.length ? 'FAIL' : 'ok', JSON.stringify(r.errors), JSON.stringify(r.notes));
  }
  console.log(`${results.length - failed.length}/${results.length} aprovados`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
