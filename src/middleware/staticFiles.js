const fs = require('fs');
const path = require('path');

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function createStaticMiddleware(publicDir) {
  const rootDir = path.resolve(publicDir);

  return function staticFiles(req, res, next) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }

    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (parsedUrl.pathname.startsWith('/api/')) {
      next();
      return;
    }

    const requested = parsedUrl.pathname === '/' ? 'client.html' : parsedUrl.pathname.replace(/^\/+/, '');
    const filePath = path.resolve(rootDir, requested);

    // Защита от выхода за пределы директории public
    if (!filePath.startsWith(rootDir + path.sep) && filePath !== rootDir) {
      res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Доступ запрещен' }));
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        next();
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = CONTENT_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  };
}

module.exports = createStaticMiddleware;
