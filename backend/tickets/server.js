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

const PORT = Number(process.env.PORT || 3005);
const PDF_DIR = path.resolve(__dirname, process.env.PDF_STORAGE_DIR || './pdfs');
if (!fs.existsSync(PDF_DIR)) {
  fs.mkdirSync(PDF_DIR, { recursive: true });
}

function log(level, message, meta = '') {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] [tickets] ${message} ${meta ? JSON.stringify(meta) : ''}`);
}

// Generador nativo de PDF 1.4 con los datos del evento y un código QR vectorial dibujado en el PDF
function buildTicketPdfBuffer(ticket) {
  const cleanText = (str) =>
    String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[()\\]/g, '');

  // Dibujar una matriz tipo QR determinista a partir del código único del ticket
  const hash = crypto.createHash('sha256').update(ticket.code).digest();
  let qrCommands = '0.08 0.08 0.10 rg\n';
  const size = 13;
  const cell = 8;
  const startX = 380;
  const startY = 560;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isCorner =
        (r < 3 && c < 3) ||
        (r < 3 && c >= size - 3) ||
        (r >= size - 3 && c < 3);
      const byteIdx = (r * size + c) % hash.length;
      const bit = (hash[byteIdx] >> ((r + c) % 8)) & 1;
      if (isCorner || bit === 1) {
        const x = startX + c * cell;
        const y = startY + (size - 1 - r) * cell;
        qrCommands += `${x} ${y} ${cell - 1} ${cell - 1} re f\n`;
      }
    }
  }

  const streamContent = [
    '0.09 0.09 0.11 rg 40 520 515 220 re f',
    '0.94 0.20 0.25 rg 40 715 515 25 re f',
    '1 1 1 rg 368 548 128 128 re f',
    qrCommands,
    'BT',
    '/F1 14 Tf 1 1 1 rg 55 723 Td (ENTRADASYA - TICKET OFICIAL CON CODIGO QR) Tj',
    '/F1 16 Tf 1 1 1 rg 0 -38 Td (' + cleanText(ticket.eventTitle).slice(0, 38) + ') Tj',
    '/F1 11 Tf 0.85 0.85 0.88 rg 0 -24 Td (Sector: ' + cleanText(ticket.sectorName) + '  |  Precio: Bs. ' + ticket.unitPrice + ') Tj',
    '0 -20 Td (Fecha: ' + cleanText(ticket.date) + ' ' + cleanText(ticket.time) + '  |  Lugar: ' + cleanText(ticket.venue).slice(0, 32) + ') Tj',
    '0 -20 Td (Cliente: ' + cleanText(ticket.buyerName) + ' (' + cleanText(ticket.buyerEmail) + ')) Tj',
    '/F1 14 Tf 0.98 0.80 0.15 rg 0 -32 Td (CODIGO QR: ' + cleanText(ticket.code) + ') Tj',
    '/F1 9 Tf 0.70 0.70 0.75 rg 0 -22 Td (Presenta este PDF en puerta. Cada entrada solo puede usarse una vez.) Tj',
    'ET'
  ].join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `5 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj) => {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  });
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

// Entradas de ejemplo precargadas para que el portero pueda probar de inmediato
const tickets = [];

function createAndStoreTicket(data) {
  const ticket = {
    id: `tkt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    code: data.code || `EYA-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    orderId: data.orderId,
    userId: data.userId,
    buyerName: data.buyerName,
    buyerEmail: data.buyerEmail,
    eventId: data.eventId,
    eventTitle: data.eventTitle,
    venue: data.venue || 'Sonilum Arena',
    date: data.date || '2026-11-21',
    time: data.time || '21:00',
    sectorName: data.sectorName,
    unitPrice: data.unitPrice,
    status: 'pagada',
    pdfPath: '',
    downloadUrl: '',
    createdAt: new Date().toISOString()
  };

  const fileName = `${ticket.code}.pdf`;
  const fullPath = path.join(PDF_DIR, fileName);
  fs.writeFileSync(fullPath, buildTicketPdfBuffer(ticket));
  ticket.pdfPath = fullPath;
  ticket.downloadUrl = `/api/tickets/download/${ticket.code}`;
  tickets.unshift(ticket);
  return ticket;
}

// Semilla inicial: 2 entradas listas para probar en la pantalla de Portero
createAndStoreTicket({
  code: 'EYA-PINK-1001',
  orderId: 'ord-demo-1',
  userId: 'usr-cliente-1',
  buyerName: 'Pablo Molina (Cliente)',
  buyerEmail: 'cliente@entradasya.bo',
  eventId: 'evt-pink-floyd',
  eventTitle: 'PINK FLOYD — THE WALL OPERA ROCK',
  venue: 'Sonilum Arena — Santa Cruz',
  date: '2026-11-21',
  time: '21:00',
  sectorName: 'Mesas VIP Escenario (40-55)',
  unitPrice: 220
});

createAndStoreTicket({
  code: 'EYA-MARV-2002',
  orderId: 'ord-demo-2',
  userId: 'usr-cliente-1',
  buyerName: 'Pablo Molina (Cliente)',
  buyerEmail: 'cliente@entradasya.bo',
  eventId: 'evt-marvel-sinfonico',
  eventTitle: 'MARVEL SINFÓNICO — VIVE EL EVENTO DEL AÑO',
  venue: 'Gran Hotel Cochabamba',
  date: '2026-11-29',
  time: '19:00',
  sectorName: 'Platea Diamante VIP',
  unitPrice: 250
});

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
  const pathname = url.pathname.replace(/^\/api\/tickets/, '') || '/';

  if (req.method === 'GET' && pathname === '/health') {
    return sendJson(res, 200, {
      status: 'ok',
      service: 'tickets',
      storage: 'in-memory + local-folder',
      pdfDirectory: PDF_DIR,
      ticketsCount: tickets.length,
      timestamp: new Date().toISOString()
    });
  }

  // Listar entradas del cliente
  if (req.method === 'GET' && (pathname === '/' || pathname === '/tickets')) {
    const userId = url.searchParams.get('userId');
    const list = userId ? tickets.filter((t) => t.userId === userId) : tickets;
    return sendJson(res, 200, { tickets: list });
  }

  // Generar entradas y guardar PDFs con QR en carpeta local (Requisito 4.6)
  if (req.method === 'POST' && pathname === '/generate') {
    try {
      const body = await readBody(req);
      const qty = Number(body.quantity || 1);
      const generated = [];
      for (let i = 0; i < qty; i++) {
        const t = createAndStoreTicket(body);
        generated.push(t);
      }
      log('INFO', `Generadas ${generated.length} entradas con PDF+QR en ${PDF_DIR} para orden ${body.orderId}`);
      return sendJson(res, 201, { tickets: generated });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // Validar código para checkin (Requisito 4.6 y 6.2)
  const validateMatch = pathname.match(/^\/validate\/([a-zA-Z0-9_-]+)$/);
  if (req.method === 'GET' && validateMatch) {
    const code = validateMatch[1].toUpperCase();
    const ticket = tickets.find((t) => t.code.toUpperCase() === code);
    if (!ticket) {
      return sendJson(res, 404, {
        exists: false,
        valid: false,
        reason: 'Código inválido: la entrada no existe.'
      });
    }
    return sendJson(res, 200, {
      exists: true,
      valid: ticket.status === 'pagada',
      ticket
    });
  }

  // Descargar PDF de la carpeta local (Requisito 4.6)
  const downloadMatch = pathname.match(/^\/download\/([a-zA-Z0-9_-]+)$/);
  if (req.method === 'GET' && downloadMatch) {
    const code = downloadMatch[1].toUpperCase();
    const ticket = tickets.find((t) => t.code.toUpperCase() === code);
    if (!ticket || !fs.existsSync(ticket.pdfPath)) {
      return sendJson(res, 404, { error: 'Archivo PDF no encontrado para este ticket.' });
    }
    const pdfBuffer = fs.readFileSync(ticket.pdfPath);
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${ticket.code}.pdf"`,
      'Content-Length': pdfBuffer.length,
      'Access-Control-Allow-Origin': '*'
    });
    return res.end(pdfBuffer);
  }

  return sendJson(res, 404, { error: `Ruta no encontrada en tickets: ${req.method} ${pathname}` });
});

server.listen(PORT, () => {
  log('INFO', `Servicio tickets escuchando en http://127.0.0.1:${PORT} (PDFs en ${PDF_DIR})`);
});
