# Plataforma de Control y Monitoreo de Calidad del Agua

Software centralizado para gestionar, supervisar y difundir el monitoreo de calidad del agua en distintos departamentos, municipios, comunidades y cuerpos de agua (ríos, arroyos, lagos y humedales), garantizando trazabilidad por técnico, ubicación geográfica y evidencia multimedia.

---

## 1. Definiciones Oficiales y Aclaraciones del Docente

Estas reglas confirman el alcance exacto evaluado en el proyecto:

1. **Parámetros obligatorios de investigación:** Además de **turbidez** y **caudal**, es **obligatorio** implementar el registro, validación y almacenamiento de **pH**, **oxígeno disuelto** y **temperatura** en cada análisis de muestreo.
2. **Publicación controlada hacia el portal público:** Cuando un técnico guarda un muestreo, **no** se refleja automáticamente en la página pública. El **Administrador** debe revisar y **liberar/publicar** el análisis técnico (pudiendo incluir un artículo informativo), momento en el cual se actualiza el estado público e historial del cuerpo de agua.
3. **Pila tecnológica libre con tipado estricto:** Se permite elegir libremente el framework y comunicación entre servicios (TypeScript + Express + REST), siempre que el backend utilice un **lenguaje tipado**.
4. **Microservicio de archivos desacoplado:** El manejo de imágenes y videos debe residir estrictamente en su propio microservicio independiente (`servicio-archivos`) con su propio volumen persistente (`:VOLUME`), separado del `backend-admin`.
5. **Despliegue local con Docker:** Todo el entorno (dominios locales, certificados SSL, Nginx, microservicios, base de datos y frontends) se desplegará y evaluará corriendo localmente en la computadora mediante Docker.
6. **Pruebas unitarias y dominio del código:** Se exigen pruebas unitarias en el backend. Más allá de un porcentaje arbitrario, se evaluará que la infraestructura funcione correctamente y que **el estudiante entienda el código generado**.
7. **Bloqueo total de salidas de campo con muestreos:** Si una salida de campo ya tiene al menos un análisis de muestreo registrado, **queda totalmente bloqueada** para edición o eliminación, incluso para el usuario Administrador.

---

## 2. Arquitectura y Stack Tecnológico

* **Backend (`services/backend-admin` y `services/servicio-archivos`):** TypeScript + Node.js + Express, estructurado bajo arquitectura en capas (`domain`, `application`, `infrastructure`, `presentation`) y pruebas unitarias con Vitest.
* **Base de datos:** PostgreSQL con volumen persistente (`:VOLUME`).
* **Almacenamiento multimedia:** Microservicio dedicado (`servicio-archivos`) con volumen persistente (`:VOLUME`) para fotos y videos de cuerpos de agua y muestreos.
* **Frontends (`frontends/admin-app` y `frontends/public-app`):** React + TypeScript.
* **Red, Proxy Inverso y Balanceo:** Nginx actuando como proxy inverso (HTTPS) y balanceador de carga entre dos réplicas del frontend público (`Frontend_PUBLICO - A` y `Frontend_PUBLICO - B`).
* **Seguridad y Despliegue:** Orquestación local con Docker Compose, certificados SSL generados manualmente con OpenSSL (CA local + certificados de dominio) y automatización CI/CD mediante GitHub Actions + `docker compose build`.

---

## 3. Estructura del Proyecto

```text
calidad-agua/
├── README.md
├── docker-compose.yml
├── .env.example
├── .github/
│   └── workflows/
│       └── ci.yml
├── nginx/
│   ├── nginx.conf
│   └── certs/                  # Certificados generados con OpenSSL (no subir claves privadas)
├── services/
│   ├── backend-admin/          # Microservicio principal en TypeScript + Express
│   │   ├── src/
│   │   │   ├── domain/         # Entidades, value objects, interfaces de repositorio y reglas puras
│   │   │   ├── application/    # Casos de uso, DTOs y puertos
│   │   │   ├── infrastructure/ # PostgreSQL, repositorios concretos, clientes HTTP, seguridad
│   │   │   └── presentation/   # Controladores, rutas, middlewares, app.ts y server.ts
│   │   ├── tests/
│   │   │   ├── domain/         # Tests unitarios puros
│   │   │   └── application/    # Tests unitarios de casos de uso
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── servicio-archivos/      # Microservicio independiente de archivos en TypeScript + Express
│       ├── src/
│       │   ├── domain/
│       │   ├── application/
│       │   ├── infrastructure/
│       │   └── presentation/
│       ├── Dockerfile
│       ├── package.json
│       └── tsconfig.json
└── frontends/
    ├── admin-app/              # Panel de Administración y Técnicos (React + TypeScript)
    └── public-app/             # Portal Público de Solo Lectura (réplicas A y B)
```

---

## 4. Requerimientos Funcionales y Reglas de Negocio

### Roles del sistema
* **Administrador:**
  * Gestiona departamentos, municipios, comunidades y cuerpos de agua (`Río`, `Arroyo`, `Lago`, `Humedal`) con ubicación geográfica y galería multimedia.
  * Crea, edita y da de baja usuarios (`ADMINISTRADOR` y `TECNICO`).
  * Programa salidas de campo (fecha inicio, fecha fin, descripción, técnicos asignados y cuerpos de agua).
  * Revisa y libera/publica los análisis técnicos de cada cuerpo de agua y puede adjuntar un artículo informativo.
  * Consulta reportes de análisis por comunidad y filtra salidas de campo por departamento, cuerpo de agua o técnico.
* **Técnico:**
  * Visualiza únicamente las salidas de campo asignadas a su usuario.
  * Registra muestreos sobre la salida de campo con galería de fotos/videos y mediciones técnicas.
* **Público (sin autenticación, solo lectura):**
  * Visualiza galería de cuerpos de agua con imagen, nombre, tipo y estado según su último muestreo **publicado/liberado** por administración.
  * Al seleccionar un cuerpo de agua, consulta su galería multimedia, artículos informativos publicados e historial de registros técnicos liberados.

### Reglas y cálculos técnicos
* **Bloqueo de salidas de campo:** Una salida de campo solo puede editarse o eliminarse si **no tiene muestreos registrados** (aplica a todos los roles, incluido el Administrador).
* **Turbidez (NTU):**
  * `< 1 NTU`: Agua muy clara, casi cristalina.
  * `1 – 5 NTU`: Agua clara, estándar habitual para consumo humano.
  * `5 – 10 NTU`: Agua ligeramente turbia (posible sabor u olor).
  * `10 – 50 NTU`: Agua turbia (no recomendable para consumo humano directo).
  * `> 50 NTU`: Agua muy turbia (no apta para consumo humano ni muchos usos industriales).
* **Caudal ($Q$):**
  $$Q = A \times V \quad (m^3/s)$$
  donde $A = \text{ancho} \times \text{profundidad media}$ ($m^2$) y $V$ es la velocidad media ($m/s$).
* **Parámetros obligatorios de investigación:**
  * **pH:** Escala de `0` a `14` (referencia aguas naturales/potables típicas entre `6.5` y `8.5`).
  * **Oxígeno disuelto ($OD$):** Medido en $mg/L$ (valores $\ge 0\text{ mg/L}$; niveles saludables suelen superar $5\text{ mg/L}$).
  * **Temperatura:** Medida en grados Celsius ($^\circ\text{C}$).

---

## 5. Plan de Construcción por Fases

1. **Fase 1 — Dominio y pruebas unitarias (`backend-admin`):** Modelar entidades, reglas puras (caudal, turbidez, pH/oxígeno/temperatura, bloqueo total de salidas con muestreos, flujo de publicación) y validar con Vitest.
2. **Fase 2 — Casos de uso, PostgreSQL y API REST (`backend-admin`):** Implementar repositorios en PostgreSQL, autenticación/autorización por roles y endpoints Express.
3. **Fase 3 — Microservicio independiente de archivos (`servicio-archivos`):** Implementar subida y consulta de imágenes/videos respaldada por su propio volumen persistente.
4. **Fase 4 — Frontends en React (`admin-app` y `public-app`):** Construir interfaces para administración, técnicos y portal público de solo lectura.
5. **Fase 5 — Orquestación Docker y Nginx:** Configurar `docker-compose.yml`, volúmenes persistentes separados, proxy inverso y balanceo de carga entre `Frontend_PUBLICO - A` y `Frontend_PUBLICO - B`.
6. **Fase 6 — Dominios locales y SSL con OpenSSL:** Configurar dominios en `hosts`, crear CA raíz local + certificados firmados con OpenSSL y habilitar HTTPS en Nginx.
7. **Fase 7 — CI/CD con GitHub Actions:** Configurar workflow para ejecutar tests unitarios, validar compilación TypeScript y verificar `docker compose build`.

---

## 6. Guía de Comandos por Etapa

### A. Crear la estructura inicial desde CMD (Windows)
```cmd
mkdir calidad-agua && cd calidad-agua
mkdir .github\workflows
mkdir nginx\certs
mkdir services\backend-admin\src\domain\entities services\backend-admin\src\domain\value-objects services\backend-admin\src\domain\repositories services\backend-admin\src\domain\rules
mkdir services\backend-admin\src\application\use-cases services\backend-admin\src\application\dtos services\backend-admin\src\application\ports
mkdir services\backend-admin\src\infrastructure\db services\backend-admin\src\infrastructure\clients services\backend-admin\src\infrastructure\security
mkdir services\backend-admin\src\presentation\http\controllers services\backend-admin\src\presentation\http\routes services\backend-admin\src\presentation\http\middlewares
mkdir services\backend-admin\tests\domain services\backend-admin\tests\application
mkdir services\servicio-archivos\src\domain services\servicio-archivos\src\application services\servicio-archivos\src\infrastructure services\servicio-archivos\src\presentation
mkdir frontends\admin-app frontends\public-app
```

### B. Desarrollo y pruebas en `backend-admin`
```cmd
cd services\backend-admin
npm install
npm run dev
npm run build
npm test
```

### C. Inicializar los frontends en React + TypeScript
```cmd
cd frontends\admin-app
npm create vite@latest . -- --template react-ts
npm install

cd ..\public-app
npm create vite@latest . -- --template react-ts
npm install
```

### D. Dominios locales en Windows (`hosts`)
Abrir Bloc de notas como **Administrador**, editar `C:\Windows\System32\drivers\etc\hosts` y agregar los dominios locales del proyecto:
```text
127.0.0.1 agua.local
127.0.0.1 admin.agua.local
127.0.0.1 api.agua.local
```

### E. Generar certificados SSL con OpenSSL (CA local + Certificado de dominio)
Desde `nginx\certs`:
```cmd
cd nginx\certs

:: 1. Generar clave privada y certificado raíz de la CA local
openssl genrsa -out ca.key 4096
openssl req -x509 -new -nodes -key ca.key -sha256 -days 3650 -out ca.crt -subj "/C=BO/ST=Santa Cruz/L=Warnes/O=CalidadAguaCA/CN=CalidadAgua Local Root CA"

:: 2. Generar clave privada y solicitud (CSR) para el servidor
openssl genrsa -out server.key 2048
openssl req -new -key server.key -out server.csr -subj "/C=BO/ST=Santa Cruz/L=Warnes/O=CalidadAgua/CN=agua.local"

:: 3. Firmar el certificado del servidor con la CA local (incluyendo SAN en server.ext)
openssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out server.crt -days 825 -sha256 -extfile server.ext
```
*(Nota: instalar `ca.crt` en Windows dentro de **Entidades de certificación raíz de confianza** para que el navegador valide la cadena de firmas sin advertencias.)*

### F. Construir y levantar todo el proyecto con Docker Compose
Desde la raíz `calidad-agua`:
```cmd
docker compose build
docker compose up -d
docker compose ps
docker compose logs -f
```

Para detener los servicios manteniendo los volúmenes de base de datos y archivos:
```cmd
docker compose down
```

### G. Flujo Git y CI/CD con GitHub
```cmd
git init
git add .
git commit -m "chore: estructura inicial del proyecto calidad-agua"
git branch -M main
git remote add origin <URL_DE_TU_REPOSITORIO_GITHUB>
git push -u origin main
```
Cada `push` disparará GitHub Actions para correr pruebas unitarias y validar `docker compose build`, y en tu entorno local actualizarás ejecutando:
```cmd
git pull origin main
docker compose build
docker compose up -d
```