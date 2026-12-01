#!/usr/bin/env bash
# =====================================================================
# deploy.sh — actualiza el sitio MYAMET en el VPS.
# Uso (desde cualquier carpeta):   ./scripts/deploy.sh
#
# En Windows este script NO se usa para producción: se ejecuta en el VPS.
# Si quiere probarlo en su PC use Git Bash:  bash scripts/deploy.sh
# (o WSL). Ver DEPLOY.md.
# =====================================================================
set -euo pipefail

# Ir a la raíz del repositorio (una carpeta arriba de scripts/)
cd "$(dirname "${BASH_SOURCE[0]}")/.."

# Sin .env no hay dominio: abortar con un mensaje claro
if [[ ! -f .env ]]; then
  echo "ERROR: falta el archivo .env. Cree uno a partir de .env.example." >&2
  exit 1
fi

echo "==> 1/4 Descargando la última versión del código (git pull)"
git pull --ff-only

echo "==> 2/4 Construyendo y levantando los contenedores (solo docker-compose.yml)"
# -f docker-compose.yml evita que se aplique docker-compose.override.yml (que es solo local)
docker compose -f docker-compose.yml up -d --build

echo "==> 3/4 Limpiando imágenes antiguas sin uso"
docker image prune -f

echo "==> 4/4 Estado actual"
docker compose -f docker-compose.yml ps
