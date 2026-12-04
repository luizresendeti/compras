const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Variável ${name} ausente. Crie o .env a partir do .env.example.`);
  return value;
}

module.exports = {
  baseUrl: required('BASE_URL'),
  user: { name: required('USER_NAME'), email: required('USER_EMAIL'), password: required('USER_PASSWORD') },
  wrongPassword: required('WRONG_PASSWORD'),
  newUserPassword: required('NEW_USER_PASSWORD'),
};
