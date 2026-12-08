const http = require('http');
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} = require('./data/users');

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Неверный формат JSON'));
      }
    });
    req.on('error', reject);
  });
}

function parseUserId(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length !== 3 || parts[0] !== 'api' || parts[1] !== 'users') {
    return null;
  }
  const id = Number(parts[2]);
  return Number.isInteger(id) && id > 0 ? id : NaN;
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // Заголовки CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  console.log(`${new Date().toISOString()} - ${method} ${pathname}`);

  if (pathname === '/' && method === 'GET') {
    handleHome(req, res);
  } else if (pathname === '/api/users' && method === 'GET') {
    handleGetUsers(req, res);
  } else if (pathname === '/api/users' && method === 'POST') {
    await handleCreateUser(req, res);
  } else if (pathname.startsWith('/api/users/') && method === 'GET') {
    handleGetUser(req, res, pathname);
  } else if (pathname.startsWith('/api/users/') && method === 'PUT') {
    await handleUpdateUser(req, res, pathname);
  } else if (pathname.startsWith('/api/users/') && method === 'DELETE') {
    handleDeleteUser(req, res, pathname);
  } else if (pathname === '/api/status' && method === 'GET') {
    handleStatus(req, res);
  } else {
    handleNotFound(req, res);
  }
});

function handleHome(req, res) {
  sendJson(res, 200, {
    message: 'Добро пожаловать на сервер!',
    endpoints: {
      '/api/users': 'GET, POST - работа с пользователями',
      '/api/users/:id': 'GET, PUT, DELETE - работа с конкретным пользователем',
      '/api/status': 'GET - информация о сервере'
    }
  });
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

async function handleCreateUser(req, res) {
  try {
    const newUser = await readJsonBody(req);
    if (typeof newUser.name !== 'string' || !newUser.name.trim() || typeof newUser.email !== 'string' || !newUser.email.trim()) {
      return sendJson(res, 400, { error: 'Имя и email обязательны' });
    }

    const created = createUser(newUser);
    sendJson(res, 201, created);
  } catch (error) {
    sendJson(res, 400, { error: error.message });
  }
}

async function handleUpdateUser(req, res, pathname) {
  const userId = parseUserId(pathname);
  if (userId === null) return handleNotFound(req, res);
  if (Number.isNaN(userId)) return sendJson(res, 400, { error: 'Некорректный ID пользователя' });

  if (!getUserById(userId)) {
    return sendJson(res, 404, { error: 'Пользователь не найден' });
  }

  try {
    const updatedData = await readJsonBody(req);
    if (updatedData.name !== undefined && !String(updatedData.name).trim()) {
      return sendJson(res, 400, { error: 'Имя не может быть пустым' });
    }
    if (updatedData.email !== undefined && !String(updatedData.email).trim()) {
      return sendJson(res, 400, { error: 'Email не может быть пустым' });
    }

    const updated = updateUser(userId, updatedData);
    sendJson(res, 200, updated);
  } catch (error) {
    sendJson(res, 400, { error: error.message });
  }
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

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Базовый сервер запущен на порту ${PORT}`);
  console.log(`http://localhost:${PORT}/`);
  console.log(`http://localhost:${PORT}/api/users`);
  console.log(`http://localhost:${PORT}/api/status`);
});
