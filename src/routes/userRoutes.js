const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} = require('../data/users');

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function parseUserId(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length !== 3 || parts[0] !== 'api' || parts[1] !== 'users') {
    return null;
  }
  const id = Number(parts[2]);
  return Number.isInteger(id) && id > 0 ? id : NaN;
}

function handleGetUsers(req, res) {
  sendJson(res, 200, getAllUsers());
}

function handleGetUser(req, res, pathname) {
  const userId = parseUserId(pathname);
  if (userId === null) return handleNotFound(req, res);
  if (Number.isNaN(userId)) return sendJson(res, 400, { error: 'Некорректный ID пользователя' });

  const user = getUserById(userId);
  if (!user) return sendJson(res, 404, { error: 'Пользователь не найден' });

  sendJson(res, 200, user);
}

function handleCreateUser(req, res) {
  if (!req.body || typeof req.body.name !== 'string' || !req.body.name.trim() || typeof req.body.email !== 'string' || !req.body.email.trim()) {
    return sendJson(res, 400, { error: 'Имя и email обязательны' });
  }

  const user = createUser(req.body);
  sendJson(res, 201, user);
}

function handleUpdateUser(req, res, pathname) {
  const userId = parseUserId(pathname);
  if (userId === null) return handleNotFound(req, res);
  if (Number.isNaN(userId)) return sendJson(res, 400, { error: 'Некорректный ID пользователя' });

  if (!getUserById(userId)) {
    return sendJson(res, 404, { error: 'Пользователь не найден' });
  }

  const body = req.body || {};
  if (body.name !== undefined && !String(body.name).trim()) {
    return sendJson(res, 400, { error: 'Имя не может быть пустым' });
  }
  if (body.email !== undefined && !String(body.email).trim()) {
    return sendJson(res, 400, { error: 'Email не может быть пустым' });
  }

  const updated = updateUser(userId, body);
  sendJson(res, 200, updated);
}

function handleDeleteUser(req, res, pathname) {
  const userId = parseUserId(pathname);
  if (userId === null) return handleNotFound(req, res);
  if (Number.isNaN(userId)) return sendJson(res, 400, { error: 'Некорректный ID пользователя' });

  const deletedUser = deleteUser(userId);
  if (!deletedUser) return sendJson(res, 404, { error: 'Пользователь не найден' });

  sendJson(res, 200, { message: 'Пользователь удален', user: deletedUser });
}

function handleStatus(req, res) {
  sendJson(res, 200, {
    status: 'Server is running',
    timestamp: new Date().toISOString(),
    usersCount: getAllUsers().length,
    memoryUsage: process.memoryUsage()
  });
}

function handleNotFound(req, res) {
  sendJson(res, 404, { error: 'Маршрут не найден' });
}

function handleRoutes(req, res) {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  if (pathname === '/api/users' && method === 'GET') {
    handleGetUsers(req, res);
  } else if (pathname === '/api/users' && method === 'POST') {
    handleCreateUser(req, res);
  } else if (pathname.startsWith('/api/users/') && method === 'GET') {
    handleGetUser(req, res, pathname);
  } else if (pathname.startsWith('/api/users/') && method === 'PUT') {
    handleUpdateUser(req, res, pathname);
  } else if (pathname.startsWith('/api/users/') && method === 'DELETE') {
    handleDeleteUser(req, res, pathname);
  } else if (pathname === '/api/status' && method === 'GET') {
    handleStatus(req, res);
  } else {
    handleNotFound(req, res);
  }
}

module.exports = handleRoutes;
