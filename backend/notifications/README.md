# Servicio `notifications` (Node.js)

Servicio interno que envía los correos de confirmación de compra con los enlaces de descarga de entradas hacia **Mailpit (SMTP)** y deja registro en sus logs de consola.

## Variables de Entorno (`.env`)
* `PORT`: Puerto del servicio (`3006`).
* `SMTP_HOST`: Host de Mailpit (`127.0.0.1`).
* `SMTP_PORT`: Puerto SMTP de Mailpit (`1025`).
* `SMTP_FROM`: Remitente (`no-reply@entradasya.bo`).

## Ejecución en Local
```bash
cd notifications
cp .env.example .env
node server.js
```
