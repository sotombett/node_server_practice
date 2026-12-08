const http = require('http');
const path = require('path');
const cors = require('./middleware/cors');
const logger = require('./middleware/logger');
const parseJsonBody = require('./middleware/parseJsonBody');
const createStaticMiddleware = require('./middleware/staticFiles');
const handleRoutes = require('./routes/userRoutes');

const publicDir = path.join(__dirname, '..', 'public');
const staticFiles = createStaticMiddleware(publicDir);

function applyMiddleware(req, res, middlewares, index = 0) {
  if (index < middlewares.length) {
    middlewares[index](req, res, () => {
      applyMiddleware(req, res, middlewares, index + 1);
    });
  }
}

const server = http.createServer((req, res) => {
  applyMiddleware(req, res, [
    cors,
    logger,
    parseJsonBody,
    staticFiles,
    handleRoutes
  ]);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Продвинутый сервер запущен на порту ${PORT}`);
  console.log(`Тестовая страница: http://localhost:${PORT}/client.html`);
  console.log(`API пользователей: http://localhost:${PORT}/api/users`);
});
