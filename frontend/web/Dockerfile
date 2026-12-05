# Imagen del servicio web de EntradasYa v1 — interfaz web y proxy /api
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# 1) Dependencias primero: esta capa se reutiliza mientras package.json no cambie
COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force

# 2) Código fuente (.env y archivos locales quedan fuera por .dockerignore)
COPY --chown=node:node . .

# 3) Ejecutar sin privilegios de root
USER node

EXPOSE 3000
CMD ["node", "server.js"]
