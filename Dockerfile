# syntax=docker/dockerfile:1

# ---------------------------------------------------------------
# Etapa 1: build de Angular
# Angular 22 exige Node >= 22.22.3, por eso se usa la rama 22 de Node.
# ---------------------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app

# Primero solo los manifiestos: así la capa de "npm ci" se reutiliza
# mientras no cambien las dependencias.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------------------------------------------------------------
# Etapa 2: Caddy sirviendo los archivos estáticos
# La salida del build está en dist/<proyecto>/browser (ver angular.json).
# ---------------------------------------------------------------
FROM caddy:2-alpine

COPY --from=build /app/dist/MYAMET/browser /srv
COPY Caddyfile /etc/caddy/Caddyfile

EXPOSE 80 443 443/udp
