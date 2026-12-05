# Servicio `web` (JavaScript Vanilla + CSS3 + Servidor Node.js)

Interfaz única para los tres tipos de usuario (**Cliente**, **Organizador** y **Portero**) (modo oscuro, hero banner de Marvel Sinfónico, filtros por categoría/ciudad y mapa interactivo de mesas/sectores de Pink Floyd).

## Características
* **Datos que guarda**: Ninguno (Requisito 4.1). Muestra la información de los demás servicios.
* **Comunicación**: Habla siempre con rutas relativas `/api/...`. En producción en Ubuntu esas rutas las enruta **Nginx** (`nginx/nginx.conf`), y en desarrollo local el propio `web/server.js` actúa como proxy transparente hacia `auth` (:3001), `events` (:3002), `orders` (:3003), `tickets` (:3005) y `checkin` (:3007).

## Variables de Entorno (`.env`)
* `PORT`: Puerto donde corre la web (`3000`).
* `AUTH_URL`, `EVENTS_URL`, `ORDERS_URL`, `TICKETS_URL`, `CHECKIN_URL`: Direcciones de los servicios para el proxy de desarrollo local.

## Ejecución en Local
```bash
cd web
cp .env.example .env
node server.js
```
