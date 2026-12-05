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

const PORT = Number(process.env.PORT || 3007);
const TICKETS_URL = process.env.TICKETS_URL || 'http://127.0.0.1:3005';
const REQUEST_TIMEOUT_MS = Number(process.env.REQUEST_TIMEOUT_MS || 3000);

function log(level, message, meta = '') {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] [checkin] ${message} ${meta ? JSON.stringify(meta) : ''}`);
}

// Registro de ingresos realizados (code -> registro de ingreso)
const checkinsByCode = new Map();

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

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 200, { ok: true });
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname.replace(/^\/api\/checkin/, '') || '/';

  if (req.method === 'GET' && pathname === '/health') {
    return sendJson(res, 200, {
      status: 'ok',
      service: 'checkin',
      storage: 'in-memory',
      totalCheckins: checkinsByCode.size,
      timestamp: new Date().toISOString()
    });
  }

  // Estadísticas y lista de ingresos por evento (Requisito 4.8)
  if (req.method === 'GET' && (pathname === '/stats' || pathname === '/')) {
    const all = Array.from(checkinsByCode.values());
    const countsByEvent = {};
    all.forEach((item) => {
      countsByEvent[item.eventId] = (countsByEvent[item.eventId] || 0) + 1;
    });
    return sendJson(res, 200, {
      totalCheckins: all.length,
      countsByEvent,
      history: all
    });
  }

  // Escanear y registrar ingreso (Sección 6: Flujo de ingreso al evento)
  if (req.method === 'POST' && pathname === '/scan') {
    try {
      const { code, eventId, gatekeeperName } = await readBody(req);
      const cleanCode = String(code || '').trim().toUpperCase();
      if (!cleanCode || !eventId) {
        return sendJson(res, 400, {
          allowed: false,
          reason: 'Debes indicar el código de la entrada y el evento activo.'
        });
      }

      // Paso 2 del Flujo 6: Consultar a tickets si el código existe y es válido
      const ticketRes = await fetch(`${TICKETS_URL}/validate/${encodeURIComponent(cleanCode)}`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      });
      const ticketData = await ticketRes.json().catch(() => ({}));

      if (!ticketRes.ok || !ticketData.exists) {
        log('WARN', `Ingreso rechazado (${cleanCode}): código inválido / no existe.`);
        return sendJson(res, 404, {
          allowed: false,
          reason: 'Código inválido: la entrada no existe en el sistema.'
        });
      }

      const ticket = ticketData.ticket;

      // Validar que pertenezca al evento donde está trabajando el portero (Requisito 4.8)
      if (ticket.eventId !== eventId) {
        log('WARN', `Ingreso rechazado (${cleanCode}): entrada pertenece a otro evento (${ticket.eventTitle}).`);
        return sendJson(res, 409, {
          allowed: false,
          reason: `Entrada de otro evento: pertenece a "${ticket.eventTitle}".`,
          ticket
        });
      }

      if (!ticketData.valid) {
        return sendJson(res, 409, {
          allowed: false,
          reason: 'La entrada no figura como pagada.',
          ticket
        });
      }

      // Validar si ya fue utilizada antes (Requisito 4.8 y 11.2)
      if (checkinsByCode.has(cleanCode)) {
        const firstScan = checkinsByCode.get(cleanCode);
        log('WARN', `Segundo escaneo rechazado para ${cleanCode}. Primer ingreso: ${firstScan.scannedAt}`);
        return sendJson(res, 409, {
          allowed: false,
          reason: `Entrada ya utilizada (primer ingreso registrado a las ${firstScan.scannedTimeFormatted} por ${firstScan.gatekeeperName}).`,
          firstScan,
          ticket
        });
      }

      // Paso 3: Registrar ingreso con fecha, hora y portero
      const now = new Date();
      const record = {
        id: `chk-${Date.now()}`,
        code: cleanCode,
        eventId: ticket.eventId,
        eventTitle: ticket.eventTitle,
        sectorName: ticket.sectorName,
        buyerName: ticket.buyerName,
        gatekeeperName: gatekeeperName || 'Carlos Rojas (Portero)',
        scannedAt: now.toISOString(),
        scannedTimeFormatted: now.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };

      checkinsByCode.set(cleanCode, record);
      log('INFO', `INGRESO PERMITIDO: ${cleanCode} -> ${ticket.buyerName} (${ticket.eventTitle})`);
      return sendJson(res, 200, {
        allowed: true,
        message: 'INGRESO PERMITIDO',
        record,
        ticket
      });
    } catch (err) {
      log('ERROR', `Error en checkin: ${err.message}`);
      return sendJson(res, 500, { allowed: false, reason: err.message });
    }
  }

  return sendJson(res, 404, { error: `Ruta no encontrada en checkin: ${req.method} ${pathname}` });
});

server.listen(PORT, () => {
  log('INFO', `Servicio checkin escuchando en http://127.0.0.1:${PORT}`);
});
