# Optimización de imágenes Docker — EntradasYa v1

Cada servicio tiene dos Dockerfiles:

| Archivo | Imagen | Propósito |
| :--- | :--- | :--- |
| `Dockerfile` | `entradasya/<servicio>:1.0` | Versión inicial ("antes"): `node:22-alpine` en una sola etapa |
| `Dockerfile.optimized` | `entradasya/<servicio>:2.0` | Versión optimizada ("después"): multi-stage + `scratch` |

Construir todo y ver la comparación:

```powershell
.\build-images.ps1
```

## Resultados (antes → después)

Medido con `docker images` (Docker 29). `DISK USAGE` es la imagen descomprimida en disco; `CONTENT SIZE` es lo que se descarga o sube a un registro (comprimido).

| Servicio | v1 disco | v2 disco | v1 descarga | v2 descarga | Reducción |
| :--- | ---: | ---: | ---: | ---: | ---: |
| web, auth, events, orders, payments, tickets, notifications | 242 MB | **107 MB** | 61.9 MB | **29.3 MB** | −56 % / −53 % |
| checkin (lleva idioma español completo) | 242 MB | **148 MB** | 61.9 MB | **41.2 MB** | −39 % / −33 % |
| **Total de los 8 servicios** (si no compartieran capas) | 1936 MB | **897 MB** | 495 MB | **246 MB** | **−54 % / −50 %** |

En la práctica, las 8 imágenes v2 comparten la capa del runtime de Node: en disco y en el registro esa capa se guarda una sola vez, y cada servicio aporta solo unos KB de código propio.

Otros datos verificados:
- Memoria en uso de cada contenedor v2: unos 13–18 MiB.
- Los 8 contenedores v2 quedan en estado `healthy`.
- Flujo completo probado con v2: registro, compra, PDF, check-in y doble escaneo rechazado.
- `docker exec <contenedor> sh` falla: **no hay shell** en la imagen.
- El proceso corre con uid **65532** (no root).

## Técnicas aplicadas

### 1. Multi-stage build (3 etapas)

```
alpine:3.22 (runtime) ─┐
                       ├──► scratch (imagen final)
node:22-alpine (build) ┘
```

- **runtime**: instala `nodejs` de Alpine y, con `ldd`, copia **solo** el binario `node` y las librerías `.so` que necesita en `/rootfs`. `apk`, `busybox` y el resto de Alpine se quedan en esta etapa.
- **build**: ejecuta `npm install --omit=dev` (solo dependencias de producción) y copia el código. `npm`, su caché y `yarn` no pasan a la imagen final.
- **final**: `FROM scratch` (imagen vacía) más lo copiado de las dos etapas anteriores.

### 2. Imagen base más ligera

| Base evaluada | Disco | Descarga | Comentario |
| :--- | ---: | ---: | :--- |
| `node:22-alpine` (v1) | 242 MB | 61.9 MB | Trae npm, yarn, corepack y shell |
| `gcr.io/distroless/nodejs22-debian12` | 204 MB | — | Sin shell, pero basada en Debian (glibc) y más pesada |
| `alpine:3.22` + `apk add nodejs` | 112 MB | 28.9 MB | Node de Alpine con librerías compartidas |
| **`scratch` + node y `.so` de Alpine (elegida)** | **107 MB** | **29.3 MB** | Estilo distroless: sin shell ni gestor de paquetes |

El `node` de Alpine pesa 53 MB, contra unos 120 MB del binario oficial, porque usa las librerías del sistema (OpenSSL, ICU, zlib…) en vez de llevarlas incluidas.

### 3. Datos de idioma (ICU) según el servicio

- 7 servicios usan `icu-data-en` (≈3 MB), porque no formatean fechas por idioma.
- `checkin` usa `icu-data-full`, porque muestra la hora con `toLocaleTimeString('es-BO')` (por ejemplo `07:58:53 p. m.`). Con `icu-data-en` saldría `07:58:53 PM`. Esto cuesta unos 40 MB extra solo en ese servicio y se controla con `ARG ICU_DATA`.

### 4. `.dockerignore` + `COPY` explícito

- `.dockerignore` excluye `node_modules`, `.env` (secretos como `JWT_SECRET`), `pdfs/`, los Dockerfiles, `*.md` y `.git`.
- Además, la etapa build copia solo `package.json`, `server.js` y, en `web`, `public/`. No se usa `COPY . .`, así que un archivo nuevo no entra a la imagen por accidente.

### 5. Pensando en producción

- **Usuario no root**: `USER 65532:65532`, la convención "nonroot" de distroless.
- **Sin shell ni gestor de paquetes**: un atacante que entre al contenedor no tiene `sh`, `apk` ni `npm`.
- **`HEALTHCHECK`** hecho con el propio `node` (no hay `curl`), contra `/health`.
- **`ENTRYPOINT` en forma de lista**: `node` es el PID 1 y recibe `SIGTERM` directamente.
- **`VOLUME /app/pdfs`** en `tickets`, para que los PDFs sobrevivan al contenedor.
- **Orden de capas**: dependencias antes que código, para aprovechar la caché de build.

## Límites y decisiones (para la defensa)

- **¿Por qué no "pocos MB"?** El intérprete de Node pesa 53 MB por sí solo. Imágenes de 5–20 MB solo se logran con lenguajes compilados a un binario estático (Go, Rust) sobre `scratch`, y eso implicaría reescribir los servicios. Con Node, unos 107 MB en disco y unos 29 MB de descarga está cerca del mínimo práctico.
- **¿Por qué no UPX?** Comprimir el binario de `node` con UPX baja unos 35 MB más, pero obliga a descomprimirlo en cada arranque: el contenedor arranca más lento y usa más RAM. Va contra el objetivo de "arrancar rápido".
- **Tiempo de arranque**: medido de `docker run` a la primera respuesta de `/health`, es similar en v1 y v2 (≈0,8–1 s, dominado por Docker). La mejora real está en el **tiempo de descarga** (la mitad de datos), que es lo que cuenta al desplegar en un clúster nuevo o al escalar en Kubernetes.
- **Depuración sin shell**: como la imagen no trae `sh`, para inspeccionar un contenedor se usa `docker logs`, o bien `docker debug` / `kubectl debug` con una imagen auxiliar.
