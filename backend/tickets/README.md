# Servicio `tickets` (Node.js)

Genera una entrada por cada asiento comprado con un código único (`EYA-XXXX-XXXX`), crea un archivo PDF real con código QR en la carpeta local `tickets/pdfs/`, permite al cliente descargarlo y responde a `checkin` si un código existe y a qué evento pertenece.

## Variables de Entorno (`.env`)
* `PORT`: Puerto del servicio (`3005`).
* `PDF_STORAGE_DIR`: Carpeta local donde se guardan los PDF generados (`./pdfs`).

## Ejecución en Local
```bash
cd tickets
cp .env.example .env
node server.js
```

## Endpoints
* `GET /health`: Chequeo de salud.
* `POST /generate`: Crea entradas y guarda sus PDFs en la carpeta local.
* `GET /tickets`: Lista las entradas emitidas (filtrable por `?userId=...`).
* `GET /validate/:code`: Informa si un código existe, a qué evento pertenece y si es válido.
* `GET /download/:code`: Descarga el PDF de la entrada desde la carpeta local del servidor.
