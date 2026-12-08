let users = [
  { id: 1, name: 'Иван Иванов', email: 'ivan@example.com' },
  { id: 2, name: 'Петр Петров', email: 'petr@example.com' },
  { id: 3, name: 'Мария Сидорова', email: 'maria@example.com' }
];

function getAllUsers() {
  return users;
}

function getUserById(id) {
  return users.find((u) => u.id === id) || null;
}

function createUser({ name, email }) {
  const nextId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;
  const user = {
    id: nextId,
    name: String(name).trim(),
    email: String(email).trim()
  };
  users.push(user);
  return user;
}

function updateUser(id, data) {
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return null;

  const updated = { ...users[index] };
  if (data.name !== undefined) updated.name = String(data.name).trim();
  if (data.email !== undefined) updated.email = String(data.email).trim();

  users[index] = updated;
  return updated;
}

function deleteUser(id) {
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return null;
  return users.splice(index, 1)[0];
}

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
