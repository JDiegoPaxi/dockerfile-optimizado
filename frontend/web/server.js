const http = require('http');
const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach((line) => {
      const match = line.match(/^([^#=]+)=(.*)$/);
      if (match && !process.env[match[1].trim()]) {
        process.env[match[1].trim()] = match[2].trim();
      }
    });
  }
}
loadEnv();

const PORT = Number(process.env.PORT || 3000);
const ROUTES = {
  '/api/auth': process.env.AUTH_URL || 'http://127.0.0.1:3001',
  '/api/events': process.env.EVENTS_URL || 'http://127.0.0.1:3002',
  '/api/orders': process.env.ORDERS_URL || 'http://127.0.0.1:3003',
  '/api/tickets': process.env.TICKETS_URL || 'http://127.0.0.1:3005',
  '/api/checkin': process.env.CHECKIN_URL || 'http://127.0.0.1:3007'
};

function log(level, message) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] [web] ${message}`);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({
      status: 'ok',
      service: 'web',
      storage: 'none',
      timestamp: new Date().toISOString()
    }));
  }

  // Proxy ligero para desarrollo local (emula a Nginx cuando se corre en Windows/Mac sin Nginx)
  const matchedPrefix = Object.keys(ROUTES).find((prefix) => url.pathname.startsWith(prefix));
  if (matchedPrefix) {
    const targetBase = ROUTES[matchedPrefix];
    const subPath = url.pathname.slice(matchedPrefix.length) || '/';
    const targetUrl = `${targetBase}${subPath}${url.search}`;

    let bodyChunks = [];
    req.on('data', (c) => bodyChunks.push(c));
    req.on('end', async () => {
      try {
        const bodyBuffer = Buffer.concat(bodyChunks);
        const fetchOptions = {
          method: req.method,
          headers: {
            'Content-Type': req.headers['content-type'] || 'application/json',
            'Authorization': req.headers['authorization'] || ''
          }
        };
        if (!['GET', 'HEAD'].includes(req.method) && bodyBuffer.length > 0) {
          fetchOptions.body = bodyBuffer;
        }
        const upstreamRes = await fetch(targetUrl, fetchOptions);
        const arrayBuf = await upstreamRes.arrayBuffer();
        res.writeHead(upstreamRes.status, {
          'Content-Type': upstreamRes.headers.get('content-type') || 'application/json',
          'Content-Disposition': upstreamRes.headers.get('content-disposition') || ''
        });
        res.end(Buffer.from(arrayBuf));
      } catch (err) {
        log('ERROR', `Error contactando ${targetUrl}: ${err.message}`);
        res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: `Servicio ${matchedPrefix} no disponible (${err.message})` }));
      }
    });
    return;
  }

  // Servir archivos estáticos desde public/
  let safePath = url.pathname === '/' ? '/index.html' : url.pathname;
  const filePath = path.join(__dirname, 'public', safePath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'text/plain; charset=utf-8' });
    return res.end(fs.readFileSync(filePath));
  }

  // Fallback SPA -> index.html
  const indexHtml = path.join(__dirname, 'public', 'index.html');
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(fs.readFileSync(indexHtml));
});

server.listen(PORT, () => {
  log('INFO', `Servicio web (UI) escuchando en http://127.0.0.1:${PORT}`);
});
