function create({ id, name, description, price, stock }) {
  return {
    id,
    name,
    description: description || '',
    price: Number(price),
    stock: Number(stock),
  };
}

module.exports = { create };
