/**
 * Banco de dados em memória.
 * Os dados vivem apenas enquanto o processo está rodando (reiniciar = voltar ao seed).
 */
const tables = {
  users: new Map(),
  products: new Map(),
  purchases: new Map(),
};

const sequences = { users: 0, products: 0, purchases: 0 };

function nextId(table) {
  sequences[table] += 1;
  return sequences[table];
}

module.exports = { tables, nextId };
