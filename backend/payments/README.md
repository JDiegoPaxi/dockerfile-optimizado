# Servicio `payments` (Node.js)

Simula una pasarela de pago interna. No se expone en Nginx: solo `orders` puede llamarlo.

## Reglas de Negocio (Sección 4.5)
* Rechaza cualquier tarjeta cuyo número termine en `0000` (configurable en `.env`).
* **Idempotencia**: No cobra dos veces la misma orden (`orderId`), aunque reciba la solicitud repetida.
* Registra cada transacción con monto, fecha y resultado.

## Variables de Entorno (`.env`)
* `PORT`: Puerto del servicio (`3004`).
* `REJECT_CARD_SUFFIX`: Sufijo de tarjeta para simular rechazo (`0000`).

## Ejecución en Local
```bash
cd payments
cp .env.example .env
node server.js
```
