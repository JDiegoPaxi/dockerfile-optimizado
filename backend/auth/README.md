# Servicio `auth` (Node.js)

Gestiona los usuarios (`cliente`, `organizador`, `portero`), cifra las contraseñas y entrega un token JWT firmado con `HS256`.

## Variables de Entorno (`.env`)
* `PORT`: Puerto del servicio (por defecto `3001`).
* `JWT_SECRET`: Secreto compartido para firmar tokens JWT.
* `NOTIFICATIONS_URL`: URL interna de `notifications` para el correo opcional de bienvenida.
* `REQUEST_TIMEOUT_MS`: Tiempo máximo de espera en llamadas HTTP (por defecto `3000`).

## Ejecución en Local
```bash
cd auth
cp .env.example .env
node server.js
```

## Endpoints
* `GET /health`: Chequeo de salud.
* `POST /register`: Registra un nuevo usuario (`name`, `email`, `password`, `role`).
* `POST /login`: Inicia sesión y devuelve `{ token, user }`.
* `GET /users`: Lista usuarios registrados (sin contraseñas) para auditoría en memoria.
