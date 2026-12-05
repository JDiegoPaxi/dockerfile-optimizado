# Imagen del servicio payments de EntradasYa v1 — pasarela simulada (servicio interno)
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3004

# 1) Dependencias primero: esta capa se reutiliza mientras package.json no cambie
COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force

# 2) Código fuente (.env y archivos locales quedan fuera por .dockerignore)
COPY --chown=node:node . .

# 3) Ejecutar sin privilegios de root
USER node

EXPOSE 3004
CMD ["node", "server.js"]
