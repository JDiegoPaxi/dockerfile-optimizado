# Servicio `checkin` (Node.js)

Controla el ingreso de las personas en la puerta del evento.

## Reglas de Negocio (Sección 4.8 y Sección 6)
* Recibe el código escaneado por el portero y el evento en el que está trabajando.
* Consulta a `tickets` si el código existe, si corresponde a ese evento y si está pagado.
* Si la entrada ya fue utilizada antes, **rechaza el ingreso indicando la hora exacta del primer ingreso**.
* Muestra cuántas personas ingresaron a cada evento.

## Variables de Entorno (`.env`)
* `PORT`: Puerto del servicio (`3007`).
* `JWT_SECRET`: Secreto JWT.
* `TICKETS_URL`: Dirección HTTP de `tickets` (`http://127.0.0.1:3005`).
* `REQUEST_TIMEOUT_MS`: Tiempo máximo de espera (`3000`).

## Ejecución en Local
```bash
cd checkin
cp .env.example .env
node server.js
```
