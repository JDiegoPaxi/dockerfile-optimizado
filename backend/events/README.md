# Servicio `events` (Node.js)

Administra el catálogo de eventos, sus sectores (`General`, `Preferencia`, `VIP`, `Mesas`), precios y cupos disponibles.

## Variables de Entorno (`.env`)
* `PORT`: Puerto del servicio (por defecto `3002`).
* `JWT_SECRET`: Secreto para validar el token JWT por su cuenta sin llamar a `auth`.

## Ejecución en Local
```bash
cd events
cp .env.example .env
node server.js
```

## Endpoints
* `GET /health`: Chequeo de salud.
* `GET /events`: Lista los eventos publicados para el cliente (o todos si se pasa `?all=true` para el organizador).
* `GET /events/:id`: Obtiene el detalle de un evento y sus sectores.
* `POST /events`: Crea un nuevo evento (requiere rol `organizador`).
* `PATCH /events/:id/status`: Cambia el estado entre `borrador`, `publicado` y `cancelado`.
* `POST /events/:id/reserve`: Reserva cupos en un sector cuando `orders` lo solicita.
* `POST /events/:id/release`: Libera cupos reservados cuando un pago es rechazado.
