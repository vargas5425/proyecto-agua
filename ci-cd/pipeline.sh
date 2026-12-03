#!/usr/bin/env bash
set -euo pipefail # se detiene si hay erores

MODE="${1:-check}"
PROJECT_NAME="calidad-agua"
PROJECT_DIR="${HOST_PROJECT_DIR:-/workspace}"
COMPOSE_FILE="${PROJECT_DIR}/docker-compose.yml"

cd "${PROJECT_DIR}"

dc() {
  docker compose -p "${PROJECT_NAME}" --project-directory "${PROJECT_DIR}" -f "${COMPOSE_FILE}" "$@"
}

echo "=================================================="
echo " CI/CD Calidad del Agua · Modo: ${MODE}"
echo " Proyecto: ${PROJECT_NAME} · Dir: ${PROJECT_DIR}"
echo "=================================================="

run_unit_tests() {
  echo "[1/3] Ejecutando pruebas unitarias en ./services/backend-admin..."
  local src="${PROJECT_DIR}/services/backend-admin"
  if [ -f "${src}/package.json" ]; then
    # Se copia a /tmp para no escribir node_modules en la carpeta de Windows
    local tmp; tmp="$(mktemp -d)"
    tar -C "${src}" --exclude=node_modules -cf - . | tar -C "${tmp}" -xf -
    (
      cd "${tmp}"
      if [ -f package-lock.json ]; then npm ci --silent; else npm install --silent; fi
      npm test
    )
    rm -rf "${tmp}"
  else
    echo "Aviso: no se encontró ${src}/package.json"
  fi
}

run_checks() {
  run_unit_tests

  echo "[2/3] Validando configuración de Docker Compose..."
  dc config -q

  echo "[3/3] Compilando imágenes..."
  dc build backend-admin servicio-archivos public-app-a public-app-b admin-app
}

run_deploy() {
  run_checks

  echo "[DEPLOY] Asegurando postgres sano..."
  dc up -d --wait postgres

  echo "[DEPLOY] Actualizando contenedores de aplicación..."
  dc up -d --no-deps backend-admin servicio-archivos public-app-a public-app-b admin-app

  echo "[DEPLOY] Recreando nginx..."
  dc up -d --no-deps --force-recreate nginx # para que recree el contenedor y recargue la configuración (IPs)

  echo "[DEPLOY] Estado:"
  dc ps
}

case "${MODE}" in
  check)  run_checks ;;
  deploy) run_deploy ;;
  *) echo "Uso: pipeline.sh [check|deploy]"; exit 1 ;;
esac