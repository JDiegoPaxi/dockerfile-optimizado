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

const PORT = Number(process.env.PORT || 3002);
const JWT_SECRET = process.env.JWT_SECRET || 'entradasya_super_secreto_v1_2026';

function log(level, message, meta = '') {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] [events] ${message} ${meta ? JSON.stringify(meta) : ''}`);
}

// Validación autónoma del token JWT sin llamar a auth (Requisito 4.2)
function verifyToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7);
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  if (sig !== expectedSig) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

// Eventos precargados (Pink Floyd, Marvel Sinfónico, etc.)
const events = [
  {
    id: 'evt-pink-floyd',
    title: 'PINK FLOYD — THE WALL OPERA ROCK',
    producer: 'FM ROCK PRODUCCIONES',
    category: 'Concierto',
    city: 'Santa Cruz de la Sierra',
    venue: 'Sonilum Arena — Santa Cruz',
    date: '2026-11-21',
    time: '21:00',
    duration: '6h',
    status: 'publicado',
    bannerColor: 'linear-gradient(135deg, #1a1a2e 0%, #ef3340 100%)',
    description: 'Tributo sinfónico y puesta en escena completa de The Wall con más de 30 músicos en escena, pantallas gigantes y experiencia inmersiva.',
    sectors: [
      { id: 'sec-pf-vip', name: 'Mesas VIP Escenario (40-55)', price: 220, capacity: 40, available: 18, color: '#3b82f6', zone: 'vip' },
      { id: 'sec-pf-pref', name: 'Mesas Preferencia (10-32 / 60-68)', price: 150, capacity: 60, available: 34, color: '#eab308', zone: 'preferencia' },
      { id: 'sec-pf-gen', name: 'General Preventa (70-86)', price: 90, capacity: 100, available: 45, color: '#22c55e', zone: 'general' }
    ]
  },
  {
    id: 'evt-marvel-sinfonico',
    title: 'MARVEL SINFÓNICO — VIVE EL EVENTO DEL AÑO',
    producer: 'SINFONIK PRODUCTORA',
    category: 'Concierto',
    city: 'Cochabamba',
    venue: 'Gran Hotel Cochabamba',
    date: '2026-11-29',
    time: '19:00',
    duration: '3h',
    status: 'publicado',
    bannerColor: 'linear-gradient(135deg, #064e3b 0%, #10b981 100%)',
    description: 'Orquesta filarmónica en vivo interpretando las bandas sonoras más épicas del Universo Cinematográfico de Marvel.',
    sectors: [
      { id: 'sec-mv-vip', name: 'Platea Diamante VIP', price: 250, capacity: 30, available: 12, color: '#3b82f6', zone: 'vip' },
      { id: 'sec-mv-pref', name: 'Preferencia Central', price: 160, capacity: 80, available: 50, color: '#eab308', zone: 'preferencia' },
      { id: 'sec-mv-gen', name: 'General', price: 100, capacity: 120, available: 82, color: '#22c55e', zone: 'general' }
    ]
  },
  {
    id: 'evt-hilando',
    title: 'EFECTO TANGO PRESENTA: HILANDO',
    producer: 'EFECTO TANGO',
    category: 'Eventos Sociales',
    city: 'La Paz',
    venue: 'Teatro Municipal Alberto Saavedra Pérez',
    date: '2026-12-05',
    time: '20:00',
    duration: '2h 30m',
    status: 'publicado',
    bannerColor: 'linear-gradient(135deg, #1e3a8a 0%, #0284c7 100%)',
    description: 'Espectáculo de danza y música rioplatense contemporánea en una velada inolvidable.',
    sectors: [
      { id: 'sec-hi-vip', name: 'Palco Preferencial', price: 180, capacity: 25, available: 9, color: '#3b82f6', zone: 'vip' },
      { id: 'sec-hi-pref', name: 'Platea Baja', price: 120, capacity: 50, available: 22, color: '#eab308', zone: 'preferencia' },
      { id: 'sec-hi-gen', name: 'Anfiteatro General', price: 70, capacity: 80, available: 0, color: '#22c55e', zone: 'general' }
    ]
  },
  {
    id: 'evt-elemental',
    title: 'ELEMENTAL V2 — VIAJE AL DESPERTAR',
    producer: 'SUNSET BOLIVIA',
    category: 'Música Electrónica',
    city: 'Santa Cruz de la Sierra',
    venue: 'Fexpocruz — Pabellón Brasil',
    date: '2026-12-12',
    time: '22:00',
    duration: '7h',
    status: 'borrador',
    bannerColor: 'linear-gradient(135deg, #311042 0%, #9333ea 100%)',
    description: 'Festival audiovisual de música electrónica con artistas internacionales invitados (en estado borrador para prueba de Organizador).',
    sectors: [
      { id: 'sec-el-vip', name: 'Backstage Lounge VIP', price: 300, capacity: 30, available: 30, color: '#3b82f6', zone: 'vip' },
      { id: 'sec-el-gen', name: 'Dancefloor General', price: 130, capacity: 200, available: 200, color: '#22c55e', zone: 'general' }
    ]
  }
];

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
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
  const pathname = url.pathname.replace(/^\/api\/events/, '') || '/';

  // Chequeo de salud (Requisito 8.5)
  if (req.method === 'GET' && pathname === '/health') {
    return sendJson(res, 200, {
      status: 'ok',
      service: 'events',
      storage: 'in-memory',
      eventsCount: events.length,
      timestamp: new Date().toISOString()
    });
  }

  // Listar eventos (Requisito 4.3: Solo los publicados aparecen en la cartelera pública)
  if (req.method === 'GET' && (pathname === '/' || pathname === '/events')) {
    const showAll = url.searchParams.get('all') === 'true';
    const list = showAll ? events : events.filter((e) => e.status === 'publicado');
    return sendJson(res, 200, { events: list });
  }

  // Obtener detalle de un evento por ID
  const detailMatch = pathname.match(/^\/(?:events\/)?([a-zA-Z0-9_-]+)$/);
  if (req.method === 'GET' && detailMatch && detailMatch[1] !== 'health') {
    const evt = events.find((e) => e.id === detailMatch[1]);
    if (!evt) return sendJson(res, 404, { error: 'Evento no encontrado.' });
    return sendJson(res, 200, { event: evt });
  }

  // Crear evento (Organizador - Requisito 4.3)
  if (req.method === 'POST' && (pathname === '/' || pathname === '/events')) {
    const user = verifyToken(req.headers.authorization);
    if (!user || user.role !== 'organizador') {
      return sendJson(res, 403, { error: 'Solo un usuario con rol organizador puede crear eventos.' });
    }
    try {
      const body = await readBody(req);
      const newEvt = {
        id: `evt-${Date.now()}`,
        title: body.title || 'Nuevo Evento',
        producer: body.producer || user.name,
        category: body.category || 'Concierto',
        city: body.city || 'Santa Cruz de la Sierra',
        venue: body.venue || 'Escenario Principal',
        date: body.date || '2026-12-20',
        time: body.time || '20:00',
        duration: body.duration || '3h',
        status: body.status || 'publicado',
        bannerColor: body.bannerColor || 'linear-gradient(135deg, #7f1d1d 0%, #ef3340 100%)',
        description: body.description || 'Evento publicado en EntradasYa.',
        sectors: Array.isArray(body.sectors) && body.sectors.length > 0
          ? body.sectors.map((s, idx) => ({
              id: `sec-${Date.now()}-${idx}`,
              name: s.name,
              price: Number(s.price),
              capacity: Number(s.capacity),
              available: Number(s.capacity),
              color: s.color || (idx === 0 ? '#3b82f6' : idx === 1 ? '#eab308' : '#22c55e'),
              zone: s.zone || (idx === 0 ? 'vip' : idx === 1 ? 'preferencia' : 'general')
            }))
          : [
              { id: `sec-${Date.now()}-0`, name: 'Sector VIP', price: 200, capacity: 30, available: 30, color: '#3b82f6', zone: 'vip' },
              { id: `sec-${Date.now()}-1`, name: 'Sector General', price: 100, capacity: 80, available: 80, color: '#22c55e', zone: 'general' }
            ]
      };
      events.unshift(newEvt);
      log('INFO', `Evento creado por ${user.email}: ${newEvt.title} (${newEvt.id})`);
      return sendJson(res, 201, { event: newEvt });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // Cambiar estado de un evento (borrador / publicado / cancelado)
  const statusMatch = pathname.match(/^\/(?:events\/)?([a-zA-Z0-9_-]+)\/status$/);
  if (req.method === 'PATCH' && statusMatch) {
    const evt = events.find((e) => e.id === statusMatch[1]);
    if (!evt) return sendJson(res, 404, { error: 'Evento no encontrado.' });
    const body = await readBody(req);
    if (['borrador', 'publicado', 'cancelado'].includes(body.status)) {
      evt.status = body.status;
      log('INFO', `Estado de evento ${evt.id} actualizado a ${evt.status}`);
    }
    return sendJson(res, 200, { event: evt });
  }

  // Reservar cupos (solicitado por orders - Requisito 4.3 y 5.2)
  const reserveMatch = pathname.match(/^\/(?:events\/)?([a-zA-Z0-9_-]+)\/reserve$/);
  if (req.method === 'POST' && reserveMatch) {
    const evt = events.find((e) => e.id === reserveMatch[1]);
    if (!evt) return sendJson(res, 404, { error: 'Evento no encontrado.' });
    if (evt.status !== 'publicado') {
      return sendJson(res, 409, { error: `El evento no está disponible para la venta (estado=${evt.status}).` });
    }
    const { sectorId, quantity } = await readBody(req);
    const qty = Number(quantity || 0);
    const sector = evt.sectors.find((s) => s.id === sectorId);
    if (!sector) return sendJson(res, 404, { error: 'Sector no encontrado.' });
    if (sector.available < qty || qty <= 0) {
      log('WARN', `Cupo agotado en ${evt.title} - ${sector.name}. Solicitado=${qty}, Disponible=${sector.available}`);
      return sendJson(res, 409, { error: 'Agotado', available: sector.available });
    }
    sector.available -= qty;
    log('INFO', `Reservados ${qty} cupos en ${evt.id} (${sector.name}). Quedan=${sector.available}`);
    return sendJson(res, 200, {
      reserved: true,
      eventId: evt.id,
      eventTitle: evt.title,
      venue: evt.venue,
      date: evt.date,
      time: evt.time,
      sectorId: sector.id,
      sectorName: sector.name,
      unitPrice: sector.price,
      remainingQuota: sector.available
    });
  }

  // Liberar cupos cuando el pago es rechazado (Requisito 4.3 y 5.3)
  const releaseMatch = pathname.match(/^\/(?:events\/)?([a-zA-Z0-9_-]+)\/release$/);
  if (req.method === 'POST' && releaseMatch) {
    const evt = events.find((e) => e.id === releaseMatch[1]);
    if (!evt) return sendJson(res, 404, { error: 'Evento no encontrado.' });
    const { sectorId, quantity } = await readBody(req);
    const qty = Number(quantity || 0);
    const sector = evt.sectors.find((s) => s.id === sectorId);
    if (!sector) return sendJson(res, 404, { error: 'Sector no encontrado.' });
    sector.available = Math.min(sector.capacity, sector.available + qty);
    log('INFO', `Liberados ${qty} cupos en ${evt.id} (${sector.name}) por pago rechazado. Disponible=${sector.available}`);
    return sendJson(res, 200, { released: true, remainingQuota: sector.available });
  }

  return sendJson(res, 404, { error: `Ruta no encontrada en events: ${req.method} ${pathname}` });
});

server.listen(PORT, () => {
  log('INFO', `Servicio events escuchando en http://127.0.0.1:${PORT}`);
});
