# Imagen del servicio tickets de EntradasYa v1 — PDFs con QR
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3005

# 1) Dependencias primero: esta capa se reutiliza mientras package.json no cambie
COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force

# 2) Código fuente (.env y archivos locales quedan fuera por .dockerignore)
COPY --chown=node:node . .

# Carpeta de PDFs escribible por el usuario node; se recomienda montar un volumen
ENV PDF_STORAGE_DIR=/app/pdfs
RUN mkdir -p /app/pdfs && chown node:node /app/pdfs
VOLUME ["/app/pdfs"]

# 3) Ejecutar sin privilegios de root
USER node

EXPOSE 3005
CMD ["node", "server.js"]
