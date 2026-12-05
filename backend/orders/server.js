const http = require('http');
const crypto = require('crypto');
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

const PORT = Number(process.env.PORT || 3003);
const JWT_SECRET = process.env.JWT_SECRET || 'entradasya_super_secreto_v1_2026';
const EVENTS_URL = process.env.EVENTS_URL || 'http://127.0.0.1:3002';
const PAYMENTS_URL = process.env.PAYMENTS_URL || 'http://127.0.0.1:3004';
const TICKETS_URL = process.env.TICKETS_URL || 'http://127.0.0.1:3005';
const NOTIFICATIONS_URL = process.env.NOTIFICATIONS_URL || 'http://127.0.0.1:3006';
const REQUEST_TIMEOUT_MS = Number(process.env.REQUEST_TIMEOUT_MS || 4000);

function log(level, message, meta = '') {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] [orders] ${message} ${meta ? JSON.stringify(meta) : ''}`);
}

function verifyToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7);
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  if (sig !== expectedSig) return null;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

const orders = [];

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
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

async function callJson(url, payload) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 200, { ok: true });
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname.replace(/^\/api\/orders/, '') || '/';

  if (req.method === 'GET' && pathname === '/health') {
    return sendJson(res, 200, {
      status: 'ok',
      service: 'orders',
      storage: 'in-memory',
      ordersCount: orders.length,
      timestamp: new Date().toISOString()
    });
  }

  // Historial de compras y métricas de ventas por evento (Requisito 4.1 y 4.4)
  if (req.method === 'GET' && (pathname === '/' || pathname === '/orders')) {
    const user = verifyToken(req.headers.authorization);
    const mineOnly = url.searchParams.get('mine') === 'true';
    if (mineOnly && user) {
      return sendJson(res, 200, { orders: orders.filter((o) => o.userId === user.id) });
    }
    return sendJson(res, 200, { orders });
  }

  // Crear compra y coordinar los demás servicios (Sección 5: Flujo de compra)
  if (req.method === 'POST' && (pathname === '/' || pathname === '/orders')) {
    const user = verifyToken(req.headers.authorization) || {
      id: 'usr-cliente-1',
      name: 'Pablo Molina (Cliente)',
      email: 'cliente@entradasya.bo',
      role: 'cliente'
    };

    try {
      const { eventId, sectorId, quantity, cardNumber } = await readBody(req);
      const qty = Number(quantity || 0);

      // Requisito 4.4: máximo 6 entradas por compra
      if (!eventId || !sectorId || qty < 1 || qty > 6) {
        return sendJson(res, 400, { error: 'Debes elegir entre 1 y 6 entradas máximo por compra.' });
      }

      // Paso 1: Crear orden en estado pendiente
      const order = {
        id: `ord-${Date.now()}`,
        userId: user.id,
        buyerName: user.name,
        buyerEmail: user.email,
        eventId,
        eventTitle: '',
        sectorId,
        sectorName: '',
        quantity: qty,
        unitPrice: 0,
        totalAmount: 0,
        status: 'pendiente',
        tickets: [],
        emailSent: false,
        createdAt: new Date().toISOString()
      };
      orders.unshift(order);
      log('INFO', `Paso 1: Orden ${order.id} creada en estado pendiente para ${user.email}`);

      // Paso 2: Pedir a events que reserve los cupos
      const reserveRes = await callJson(`${EVENTS_URL}/events/${eventId}/reserve`, {
        sectorId,
        quantity: qty
      });

      if (!reserveRes.ok) {
        order.status = 'cancelada';
        log('WARN', `Paso 2 falló para ${order.id}: ${reserveRes.data.error || 'Agotado'}`);
        return sendJson(res, 409, {
          error: reserveRes.data.error || 'Agotado',
          order
        });
      }

      order.eventTitle = reserveRes.data.eventTitle;
      order.sectorName = reserveRes.data.sectorName;
      order.unitPrice = reserveRes.data.unitPrice;
      order.totalAmount = order.unitPrice * qty;

      // Paso 3: Pedir a payments que realice el cobro
      const paymentRes = await callJson(`${PAYMENTS_URL}/charge`, {
        orderId: order.id,
        amount: order.totalAmount,
        cardNumber: String(cardNumber || '4532111122223333')
      });

      if (!paymentRes.ok || paymentRes.data.status !== 'aprobado') {
        // Si el pago es rechazado, pide a events que libere los cupos y marca la orden como rechazada
        await callJson(`${EVENTS_URL}/events/${eventId}/release`, {
          sectorId,
          quantity: qty
        }).catch((e) => log('ERROR', `Error liberando cupos: ${e.message}`));

        order.status = 'rechazada';
        order.paymentReason = paymentRes.data.reason || 'Tarjeta rechazada por la pasarela';
        log('WARN', `Paso 3: Pago rechazado para ${order.id}. Cupos liberados en events.`);
        return sendJson(res, 402, {
          error: `Pago rechazado: ${order.paymentReason}. Se liberaron los cupos reservados.`,
          order
        });
      }

      order.status = 'pagada';
      order.transactionId = paymentRes.data.transactionId;
      log('INFO', `Paso 3: Pago aprobado (${order.transactionId}). Orden ${order.id} pasa a pagada.`);

      // Paso 4: Pedir a tickets que genere las entradas y los PDF con QR
      const ticketsRes = await callJson(`${TICKETS_URL}/generate`, {
        orderId: order.id,
        userId: user.id,
        buyerName: user.name,
        buyerEmail: user.email,
        eventId: order.eventId,
        eventTitle: order.eventTitle,
        venue: reserveRes.data.venue,
        date: reserveRes.data.date,
        time: reserveRes.data.time,
        sectorName: order.sectorName,
        unitPrice: order.unitPrice,
        quantity: order.quantity
      });

      if (ticketsRes.ok && Array.isArray(ticketsRes.data.tickets)) {
        order.tickets = ticketsRes.data.tickets;
      }

      // Paso 5: Pedir a notifications que envíe el correo de confirmación (Requisito 4.4: si falla, la compra sigue siendo válida)
      try {
        const notifRes = await callJson(`${NOTIFICATIONS_URL}/purchase-confirmation`, {
          orderId: order.id,
          buyerName: user.name,
          buyerEmail: user.email,
          eventTitle: order.eventTitle,
          sectorName: order.sectorName,
          quantity: order.quantity,
          totalAmount: order.totalAmount,
          tickets: order.tickets
        });
        order.emailSent = notifRes.ok;
      } catch (notifErr) {
        log('WARN', `Paso 5: El servicio notifications falló (${notifErr.message}), pero la compra ${order.id} sigue siendo válida.`);
        order.emailSent = false;
      }

      return sendJson(res, 201, { order });
    } catch (err) {
      log('ERROR', `Error en flujo de compra: ${err.message}`);
      return sendJson(res, 500, { error: err.message });
    }
  }

  return sendJson(res, 404, { error: `Ruta no encontrada en orders: ${req.method} ${pathname}` });
});

server.listen(PORT, () => {
  log('INFO', `Servicio orders escuchando en http://127.0.0.1:${PORT}`);
});
