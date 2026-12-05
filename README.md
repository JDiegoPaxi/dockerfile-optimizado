# EntradasYa v1 — Proyecto Separado en `frontend/` y `backend/`

Plataforma de venta de entradas, estructurada separando claramente la capa de presentación (`frontend/`) de los 7 microservicios de negocio (`backend/`) y la puerta de enlace (`nginx/`).

## Estructura de Carpetas del Proyecto

```text
entradasya-v1/
├── frontend/
│   └── web/                  # Servicio 1: Interfaz JS Vanilla + CSS (:3000)
├── backend/
│   ├── auth/                 # Servicio 2: Usuarios, roles y JWT (:3001)
│   ├── events/               # Servicio 3: Cartelera, sectores y cupos (:3002)
│   ├── orders/               # Servicio 4: Orquestador de compras (:3003)
│   ├── payments/             # Servicio 5: Pasarela simulada e idempotente (:3004)
│   ├── tickets/              # Servicio 6: Generación de PDF + QR local (:3005)
│   ├── notifications/        # Servicio 7: Envío de correos a Mailpit SMTP (:3006)
│   └── checkin/              # Servicio 8: Escaneo QR y control de puerta (:3007)
├── nginx/
│   └── nginx.conf            # Gateway inverso (:80)
├── BITACORA.md               # Bitácora técnica requerida en la Sección 8
└── start-all.js              # Lanzador automático de los 8 servicios
```

## Cómo Ejecutar Todo el Proyecto

1. Abre una terminal en la carpeta raíz `entradasya-v1/`.
2. Ejecuta:
   ```bash
   node start-all.js
   ```
   *(O en Windows PowerShell: `.\start-all.ps1`)*.
3. Abre `http://localhost:3000` en tu navegador.
