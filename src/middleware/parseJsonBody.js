function parseJsonBody(req, res, next) {
  if (req.method !== 'POST' && req.method !== 'PUT') {
    next();
    return;
  }

  let body = '';
  req.on('data', (chunk) => {
    body += chunk.toString();
  });

  req.on('end', () => {
    if (!body) {
      req.body = {};
      next();
      return;
    }

    try {
      req.body = JSON.parse(body);
      next();
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Неверный формат JSON' }));
    }
  });
}

module.exports = parseJsonBody;
