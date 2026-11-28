CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(160) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  rol VARCHAR(20) NOT NULL CHECK (rol IN ('ADMINISTRADOR', 'TECNICO')),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS departamentos (
  id UUID PRIMARY KEY,
  nombre VARCHAR(120) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS municipios (
  id UUID PRIMARY KEY,
  departamento_id UUID NOT NULL REFERENCES departamentos(id) ON DELETE RESTRICT,
  nombre VARCHAR(120) NOT NULL,
  UNIQUE (departamento_id, nombre)
);

CREATE TABLE IF NOT EXISTS comunidades (
  id UUID PRIMARY KEY,
  municipio_id UUID NOT NULL REFERENCES municipios(id) ON DELETE RESTRICT,
  nombre VARCHAR(120) NOT NULL,
  UNIQUE (municipio_id, nombre)
);

CREATE TABLE IF NOT EXISTS cuerpos_de_agua (
  id UUID PRIMARY KEY,
  comunidad_id UUID NOT NULL REFERENCES comunidades(id) ON DELETE RESTRICT,
  nombre VARCHAR(150) NOT NULL,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('RIO', 'ARROYO', 'LAGO', 'HUMEDAL')),
  latitud DECIMAL(9, 6) NOT NULL,
  longitud DECIMAL(9, 6) NOT NULL,
  estado_actual VARCHAR(20) NOT NULL DEFAULT 'SIN_DATOS'
    CHECK (estado_actual IN ('SIN_DATOS', 'OPTIMO', 'ACEPTABLE', 'PRECAUCION', 'CRITICO')),
  articulo_informativo TEXT,
  publicado BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS salidas_de_campo (
  id UUID PRIMARY KEY,
  descripcion TEXT NOT NULL,
  fecha_inicio TIMESTAMP NOT NULL,
  fecha_fin TIMESTAMP NOT NULL,
  creado_por UUID REFERENCES usuarios(id),
  creado_en TIMESTAMP NOT NULL DEFAULT NOW(),
  CHECK (fecha_fin >= fecha_inicio)
);

CREATE TABLE IF NOT EXISTS salida_campo_tecnicos (
  salida_campo_id UUID NOT NULL REFERENCES salidas_de_campo(id) ON DELETE CASCADE,
  tecnico_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
  PRIMARY KEY (salida_campo_id, tecnico_id)
);

CREATE TABLE IF NOT EXISTS salida_campo_cuerpos_agua (
  salida_campo_id UUID NOT NULL REFERENCES salidas_de_campo(id) ON DELETE CASCADE,
  cuerpo_agua_id UUID NOT NULL REFERENCES cuerpos_de_agua(id) ON DELETE RESTRICT,
  PRIMARY KEY (salida_campo_id, cuerpo_agua_id)
);

CREATE TABLE IF NOT EXISTS muestreos (
  id UUID PRIMARY KEY,
  salida_campo_id UUID NOT NULL REFERENCES salidas_de_campo(id) ON DELETE RESTRICT,
  cuerpo_agua_id UUID NOT NULL REFERENCES cuerpos_de_agua(id) ON DELETE RESTRICT,
  tecnico_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
  fecha_muestreo TIMESTAMP NOT NULL DEFAULT NOW(),
  turbidez_ntu DECIMAL(10, 4) NOT NULL CHECK (turbidez_ntu >= 0),
  ancho_metros DECIMAL(10, 4) NOT NULL CHECK (ancho_metros > 0),
  profundidad_media_metros DECIMAL(10, 4) NOT NULL CHECK (profundidad_media_metros > 0),
  velocidad_media_m_s DECIMAL(10, 4) NOT NULL CHECK (velocidad_media_m_s > 0),
  caudal_m3_s DECIMAL(12, 4) NOT NULL CHECK (caudal_m3_s > 0),
  ph DECIMAL(4, 2) NOT NULL CHECK (ph >= 0 AND ph <= 14),
  oxigeno_disuelto_mg_l DECIMAL(8, 4) NOT NULL CHECK (oxigeno_disuelto_mg_l >= 0),
  temperatura_celsius DECIMAL(6, 2) NOT NULL CHECK (temperatura_celsius >= -10 AND temperatura_celsius <= 60),
  publicado BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS medios_adjuntos (
  id UUID PRIMARY KEY,
  url TEXT NOT NULL,
  tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('IMAGEN', 'VIDEO')),
  descripcion TEXT,
  cuerpo_agua_id UUID REFERENCES cuerpos_de_agua(id) ON DELETE CASCADE,
  muestreo_id UUID REFERENCES muestreos(id) ON DELETE CASCADE,
  CHECK (
    (cuerpo_agua_id IS NOT NULL AND muestreo_id IS NULL) OR
    (cuerpo_agua_id IS NULL AND muestreo_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_municipios_departamento ON municipios(departamento_id);
CREATE INDEX IF NOT EXISTS idx_comunidades_municipio ON comunidades(municipio_id);
CREATE INDEX IF NOT EXISTS idx_cuerpos_comunidad ON cuerpos_de_agua(comunidad_id);
CREATE INDEX IF NOT EXISTS idx_muestreos_salida ON muestreos(salida_campo_id);
CREATE INDEX IF NOT EXISTS idx_muestreos_cuerpo ON muestreos(cuerpo_agua_id);