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

const PORT = Number(process.env.PORT || 3004);
const REJECT_CARD_SUFFIX = process.env.REJECT_CARD_SUFFIX || '0000';

function log(level, message, meta = '') {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] [payments] ${message} ${meta ? JSON.stringify(meta) : ''}`);
}

// Mapa por orderId para garantizar que NUNCA se cobre dos veces la misma orden (Requisito 4.5)
const transactionsByOrder = new Map();

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('JSON inválido'));
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  if (req.method === 'GET' && pathname === '/health') {
    return sendJson(res, 200, {
      status: 'ok',
      service: 'payments',
      storage: 'in-memory',
      transactionsCount: transactionsByOrder.size,
      timestamp: new Date().toISOString()
    });
  }

  if (req.method === 'GET' && pathname === '/transactions') {
    return sendJson(res, 200, { transactions: Array.from(transactionsByOrder.values()) });
  }

  if (req.method === 'POST' && pathname === '/charge') {
    try {
      const { orderId, amount, cardNumber } = await readBody(req);
      if (!orderId) return sendJson(res, 400, { error: 'orderId es obligatorio.' });

      // Idempotencia: si la orden ya fue procesada, devuelve exactamente el mismo resultado sin volver a cobrar
      if (transactionsByOrder.has(orderId)) {
        const existing = transactionsByOrder.get(orderId);
        log('INFO', `Solicitud repetida para ${orderId}: devolviendo transacción previa (${existing.transactionId})`);
        return sendJson(res, existing.status === 'aprobado' ? 200 : 402, {
          ...existing,
          idempotentReplay: true
        });
      }

      const cleanCard = String(cardNumber || '').replace(/\s+/g, '');
      const isRejected = cleanCard.endsWith(REJECT_CARD_SUFFIX);

      const tx = {
        transactionId: `pay-${Date.now()}`,
        orderId,
        amount: Number(amount || 0),
        cardLast4: cleanCard.slice(-4) || '1234',
        status: isRejected ? 'rechazado' : 'aprobado',
        reason: isRejected ? `Tarjeta terminada en ${REJECT_CARD_SUFFIX} rechazada por regla fija` : 'Cargo aprobado',
        createdAt: new Date().toISOString()
      };

      transactionsByOrder.set(orderId, tx);
      log(isRejected ? 'WARN' : 'INFO', `Transacción ${tx.transactionId} para orden ${orderId}: ${tx.status} (Bs. ${tx.amount})`);
      return sendJson(res, isRejected ? 402 : 200, tx);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  return sendJson(res, 404, { error: `Ruta no encontrada en payments: ${req.method} ${pathname}` });
});

server.listen(PORT, () => {
  log('INFO', `Servicio interno payments escuchando en http://127.0.0.1:${PORT}`);
});
