const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// 1. Cargar variables de entorno desde .env (Requisito 8.1)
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

const PORT = Number(process.env.PORT || 3001);
const JWT_SECRET = process.env.JWT_SECRET || 'entradasya_super_secreto_v1_2026';
const NOTIFICATIONS_URL = process.env.NOTIFICATIONS_URL || 'http://127.0.0.1:3006';
const REQUEST_TIMEOUT_MS = Number(process.env.REQUEST_TIMEOUT_MS || 3000);

// 2. Logger estructurado con fecha, nivel y mensaje (Requisito 8.6)
function log(level, message, meta = '') {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] [auth] ${message} ${meta ? JSON.stringify(meta) : ''}`);
}

// 3. Cifrado de contraseñas (nunca en texto plano - Requisito 4.2)
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, originalHash] = storedHash.split(':');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'));
}

// 4. Emisión de JWT HS256 con id y rol del usuario (Requisito 4.2)
function signJwt(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12
  })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

// 5. Base de datos en memoria (Hardcodeada con los 3 roles del sistema)
const users = [
  {
    id: 'usr-cliente-1',
    name: 'Pablo Molina (Cliente)',
    email: 'cliente@entradasya.bo',
    passwordHash: hashPassword('123456'),
    role: 'cliente'
  },
  {
    id: 'usr-organizador-1',
    name: 'Sinfonik Productora (Organizador)',
    email: 'organizador@entradasya.bo',
    passwordHash: hashPassword('123456'),
    role: 'organizador'
  },
  {
    id: 'usr-portero-1',
    name: 'Carlos Rojas (Portero Puerta A)',
    email: 'portero@entradasya.bo',
    passwordHash: hashPassword('123456'),
    role: 'portero'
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
      } catch (e) {
        reject(new Error('JSON inválido'));
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 200, { ok: true });
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname.replace(/^\/api\/auth/, '') || '/';

  // Chequeo de salud (Requisito 8.5)
  if (req.method === 'GET' && pathname === '/health') {
    return sendJson(res, 200, {
      status: 'ok',
      service: 'auth',
      storage: 'in-memory',
      usersCount: users.length,
      timestamp: new Date().toISOString()
    });
  }

  // Listar usuarios (sin passwordHash)
  if (req.method === 'GET' && pathname === '/users') {
    const safeUsers = users.map(({ passwordHash, ...u }) => u);
    return sendJson(res, 200, { users: safeUsers });
  }

  // Registro de usuario (Requisito 4.2)
  if (req.method === 'POST' && pathname === '/register') {
    try {
      const { name, email, password, role } = await readBody(req);
      if (!name || !email || !password) {
        return sendJson(res, 400, { error: 'Nombre, correo y contraseña requeridos.' });
      }
      const normalizedEmail = String(email).trim().toLowerCase();
      if (users.some((u) => u.email === normalizedEmail)) {
        return sendJson(res, 409, { error: 'El correo ya está registrado.' });
      }
      const validRoles = ['cliente', 'organizador', 'portero'];
      const assignedRole = validRoles.includes(role) ? role : 'cliente';

      const newUser = {
        id: `usr-${Date.now()}`,
        name: String(name).trim(),
        email: normalizedEmail,
        passwordHash: hashPassword(String(password)),
        role: assignedRole
      };
      users.push(newUser);
      log('INFO', `Usuario registrado: ${newUser.email} (${newUser.role})`);

      // Opcionalmente envía correo de bienvenida (Requisito 4.7)
      fetch(`${NOTIFICATIONS_URL}/welcome`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newUser.email, name: newUser.name }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      }).catch((err) => log('WARN', `No se pudo enviar correo de bienvenida: ${err.message}`));

      const token = signJwt({ sub: newUser.id, id: newUser.id, role: newUser.role, name: newUser.name, email: newUser.email });
      return sendJson(res, 201, {
        token,
        user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
      });
    } catch (err) {
      log('ERROR', err.message);
      return sendJson(res, 400, { error: err.message });
    }
  }

  // Inicio de sesión (Requisito 4.2)
  if (req.method === 'POST' && pathname === '/login') {
    try {
      const { email, password } = await readBody(req);
      const normalizedEmail = String(email || '').trim().toLowerCase();
      const user = users.find((u) => u.email === normalizedEmail);
      if (!user || !verifyPassword(String(password || ''), user.passwordHash)) {
        log('WARN', `Intento de login fallido para ${normalizedEmail}`);
        return sendJson(res, 401, { error: 'Credenciales inválidas.' });
      }
      const token = signJwt({ sub: user.id, id: user.id, role: user.role, name: user.name, email: user.email });
      log('INFO', `Inicio de sesión exitoso: ${user.email} [rol=${user.role}]`);
      return sendJson(res, 200, {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  return sendJson(res, 404, { error: `Ruta no encontrada en auth: ${req.method} ${pathname}` });
});

server.listen(PORT, () => {
  log('INFO', `Servicio auth escuchando en http://127.0.0.1:${PORT}`);
});
