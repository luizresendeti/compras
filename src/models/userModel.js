/**
 * Model de usuário.
 * `passwordHash` nunca deve sair da API: use sempre toPublic().
 */
function create({ id, name, email, passwordHash, createdAt }) {
  return {
    id,
    name,
    email: String(email).toLowerCase(),
    passwordHash,
    createdAt: createdAt || new Date().toISOString(),
  };
}

function toPublic(user) {
  if (!user) return null;
  const { passwordHash, ...publicData } = user;
  return publicData;
}

module.exports = { create, toPublic };
