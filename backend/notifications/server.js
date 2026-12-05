const http = require('http');
const net = require('net');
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

const PORT = Number(process.env.PORT || 3006);
const SMTP_HOST = process.env.SMTP_HOST || '127.0.0.1';
const SMTP_PORT = Number(process.env.SMTP_PORT || 1025);
const SMTP_FROM = process.env.SMTP_FROM || 'no-reply@entradasya.bo';

function log(level, message, meta = '') {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] [notifications] ${message} ${meta ? JSON.stringify(meta) : ''}`);
}

// Envío SMTP ligero hacia Mailpit (puerto 1025) sin librerías pesadas
function sendSmtpMailpit({ to, subject, textBody }) {
  return new Promise((resolve) => {
    const client = net.createConnection({ host: SMTP_HOST, port: SMTP_PORT, timeout: 1500 }, () => {
      const commands = [
        `HELO entradasya.local\r\n`,
        `MAIL FROM:<${SMTP_FROM}>\r\n`,
        `RCPT TO:<${to}>\r\n`,
        `DATA\r\n`,
        `From: EntradasYa <${SMTP_FROM}>\r\nTo: <${to}>\r\nSubject: ${subject}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${textBody}\r\n.\r\n`,
        `QUIT\r\n`
      ];
      let idx = 0;
      const sendNext = () => {
        if (idx < commands.length) {
          client.write(commands[idx++], sendNext);
        }
      };
      sendNext();
    });

    client.on('end', () => resolve({ deliveredToMailpit: true }));
    client.on('timeout', () => {
      client.destroy();
      resolve({ deliveredToMailpit: false, note: 'Mailpit no detectado en puerto 1025; registrado en logs de consola.' });
    });
    client.on('error', () => {
      resolve({ deliveredToMailpit: false, note: 'Mailpit apagado; correo registrado en consola.' });
    });
  });
}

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
      service: 'notifications',
      storage: 'none (logs only)',
      smtpTarget: `${SMTP_HOST}:${SMTP_PORT}`,
      timestamp: new Date().toISOString()
    });
  }

  if (req.method === 'POST' && pathname === '/welcome') {
    const { email, name } = await readBody(req);
    const subject = 'Bienvenido a EntradasYa';
    const textBody = `Hola ${name}, tu cuenta (${email}) fue creada exitosamente en EntradasYa.`;
    const smtpResult = await sendSmtpMailpit({ to: email, subject, textBody });
    log('INFO', `Correo de bienvenida procesado para ${email}`, smtpResult);
    return sendJson(res, 200, { sent: true, ...smtpResult });
  }

  if (req.method === 'POST' && pathname === '/purchase-confirmation') {
    const body = await readBody(req);
    const links = (body.tickets || []).map((t) => `${t.code} -> ${t.downloadUrl}`).join(', ');
    const subject = `Confirmacion de Compra ${body.orderId} - ${body.eventTitle}`;
    const textBody = [
      `Hola ${body.buyerName},`,
      `Tu compra (${body.orderId}) para ${body.eventTitle} (${body.sectorName}) por Bs. ${body.totalAmount} fue confirmada.`,
      `Descarga tus entradas PDF con QR: ${links}`
    ].join('\n');

    const smtpResult = await sendSmtpMailpit({ to: body.buyerEmail, subject, textBody });
    log('INFO', `Correo de confirmación enviado a ${body.buyerEmail} para orden ${body.orderId}`, {
      tickets: links,
      ...smtpResult
    });
    return sendJson(res, 200, { sent: true, ...smtpResult });
  }

  return sendJson(res, 404, { error: `Ruta no encontrada en notifications: ${req.method} ${pathname}` });
});

server.listen(PORT, () => {
  log('INFO', `Servicio interno notifications escuchando en http://127.0.0.1:${PORT}`);
});
