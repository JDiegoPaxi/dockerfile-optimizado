# Servicio `orders` (Node.js)

Orquesta todo el flujo de compra (máximo 6 entradas por compra) comunicándose en orden con `events`, `payments`, `tickets` y `notifications`.

## Variables de Entorno (`.env`)
* `PORT`: Puerto del servicio (`3003`).
* `JWT_SECRET`: Secreto JWT.
* `EVENTS_URL`: Dirección HTTP de `events` (`http://127.0.0.1:3002`).
* `PAYMENTS_URL`: Dirección HTTP de `payments` (`http://127.0.0.1:3004`).
* `TICKETS_URL`: Dirección HTTP de `tickets` (`http://127.0.0.1:3005`).
* `NOTIFICATIONS_URL`: Dirección HTTP de `notifications` (`http://127.0.0.1:3006`).
* `REQUEST_TIMEOUT_MS`: Tiempo máximo de espera por petición (`4000`).

## Ejecución en Local
```bash
cd orders
cp .env.example .env
node server.js
```

## Endpoints
* `GET /health`: Chequeo de salud.
* `POST /orders`: Procesa una compra de principio a fin.
* `GET /orders`: Devuelve las compras del cliente autenticado (o todas para reportes del organizador).
