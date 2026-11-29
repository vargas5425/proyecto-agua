# Calidad de Agua (`calidad-agua`)

Plataforma contenerizada para el monitoreo de calidad del agua, gestión administrativa, consulta pública y gestión de archivos multimedia, orquestada mediante **Docker Compose** con proxy inverso **Nginx** y **HTTPS local (`calidadagua.local`)**.

---

## Arquitectura y Servicios

El stack se compone de los siguientes servicios gestionados en Docker Compose:

* **`nginx` (`agua-nginx`)**: Proxy inverso en los puertos `80` y `443` con SSL/TLS (`server.crt` firmado por CA local incluyendo SAN para `calidadagua.local` y `localhost`), enrutando el tráfico hacia los portales frontend, `/api/` y `/archivos/`.
* **`backend-admin` (`agua-backend-admin`)**: API de administración y consulta pública (puerto interno `3001`), encargada de verificar el esquema en PostgreSQL y atender las consultas del sistema.
* **`servicio-archivos` (`agua-servicio-archivos`)**: Microservicio de almacenamiento y entrega de archivos/imágenes (puerto interno `3002`), respaldado por volumen persistente.
* **`postgres` (`agua-postgres`)**: Base de datos relacional (`postgres:16-alpine`) con verificación de salud (`healthy`) y persistencia de datos.
* **`admin-app` (`agua-admin-app`)**: Aplicación web administrativa (`/admin/`).
* **`public-app-a` y `public-app-b` (`agua-public-app-a`, `agua-public-app-b`)**: Aplicaciones web públicas del portal (`/`).

---

## Requisitos Previos

* **Docker** y **Docker Compose** instalados y en ejecución.
* Resolución del dominio local `calidadagua.local` apuntando a `127.0.0.1` en el archivo `hosts` del sistema operativo (y, si se desea evitar advertencias de certificado en el navegador, la CA local `ca.crt` instalada en el almacén de autoridades de confianza del equipo).
* Certificados SSL configurados en la ruta esperada por `nginx` (`server.crt` y `server.key` con SAN para `calidadagua.local` y `localhost`).

---

## Levantamiento y Reconstrucción Desde Cero

Para garantizar que el entorno arranque limpio, sin referencias de red o DNS desactualizadas en Nginx y cumpliendo con el criterio de construcción limpia con Docker Compose:

### 1. Levantar por primera vez

```bash
docker compose build
docker compose up -d
```

### 2. Reconstruir contenedores de forma limpia

Cuando realicemos cambios en el código, `Dockerfile` o dependencias y queramos reconstruir el stack:

1. **Detener y retirar los contenedores actuales** (sin `-v` para conservar los volúmenes de PostgreSQL y de archivos):

```bash
docker compose down
```

2. **Reconstruir las imágenes y levantar todos los servicios juntos**:

```bash
docker compose build --no-cache
docker compose up -d
```

>`docker compose down` antes de reconstruir:** si se reconstruye y reemplaza contenedores mientras `nginx` lleva tiempo encendido, `nginx` puede mantener conexiones o resoluciones de red anteriores hacia los servicios recreados y devolver `502 Bad Gateway`. Al hacer `docker compose down` y luego `docker compose up -d`, `nginx` y todos los servicios se crean y conectan a la red desde cero al mismo tiempo. *(Solo si en algún momento se nota un `502` aislado en `nginx`, podemos refrescar el proxy con `docker compose up -d --force-recreate nginx`).*

### 3. Verificar estado y logs

```bash
docker compose ps
docker compose logs --tail=30 backend-admin servicio-archivos nginx
```

---

## Accesos Locales

* **Portal público:** `https://calidadagua.local/`
* **Panel administrativo:** `https://calidadagua.local/admin/`
* **Endpoints de API (vía proxy):** `https://calidadagua.local/api/...`
* **Archivos e imágenes (vía proxy):** `https://calidadagua.local/archivos/...`

---

## Criterio de CI/CD

De acuerdo con las indicaciones, el enfoque prioriza que el proyecto sea autosuficiente al ejecutar `docker compose build` y `docker compose up -d`, **evitando *self-hosted runners* que obliguen a configurar o intervenir manualmente los contenedores una vez desplegados**.

