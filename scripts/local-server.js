require('dotenv').config();
const http = require('http');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const port = Number(process.env.PORT || 3000);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

const apiRoutes = [
  { pattern: /^\/api\/health$/, handler: require('../api/health') },
  { pattern: /^\/api\/auth\/register$/, handler: require('../api/auth/register') },
  { pattern: /^\/api\/auth\/login$/, handler: require('../api/auth/login') },
  { pattern: /^\/api\/auth\/me$/, handler: require('../api/auth/me') },
  { pattern: /^\/api\/bookings\/reset-demo$/, handler: require('../api/bookings/reset-demo') },
  { pattern: /^\/api\/bookings$/, handler: require('../api/bookings/index') },
  { pattern: /^\/api\/bookings\/([^/]+)$/, handler: require('../api/bookings/[id]'), param: 'id' },
  { pattern: /^\/api\/slots\/toggle$/, handler: require('../api/slots/toggle') }
];

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || '/', `http://127.0.0.1:${port}`);
  const pathname = urlObj.pathname;

  for (const route of apiRoutes) {
    const match = pathname.match(route.pattern);
    if (match) {
      req.query = Object.fromEntries(urlObj.searchParams.entries());
      if (route.param && match[1]) {
        req.query[route.param] = decodeURIComponent(match[1]);
      }
      try {
        await route.handler(req, res);
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
      return;
    }
  }

  let relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  let filePath = path.join(rootDir, relPath);
  if (!fs.existsSync(filePath) && !path.extname(filePath) && fs.existsSync(`${filePath}.html`)) {
    filePath = `${filePath}.html`;
  }
  if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.statusCode = 404;
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath);
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  fs.createReadStream(filePath).pipe(res);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Blackstone Role App server running on http://127.0.0.1:${port}`);
});
