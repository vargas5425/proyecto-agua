INSERT INTO departamentos (id, nombre)
VALUES ('10000000-0000-4000-8000-000000000001', 'Santa Cruz')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO municipios (id, departamento_id, nombre)
VALUES (
  '20000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000001',
  'Santa Cruz de la Sierra'
)
ON CONFLICT (departamento_id, nombre) DO NOTHING;

INSERT INTO comunidades (id, municipio_id, nombre)
VALUES (
  '30000000-0000-4000-8000-000000000001',
  '20000000-0000-4000-8000-000000000001',
  'Comunidad Central'
)
ON CONFLICT (municipio_id, nombre) DO NOTHING;

INSERT INTO usuarios (id, nombre, correo, password_hash, rol, activo)
VALUES
  (
    '40000000-0000-4000-8000-000000000001',
    'Administrador Local',
    'admin@local.dev',
    'dev_placeholder_hash',
    'ADMINISTRADOR',
    TRUE
  ),
  (
    '40000000-0000-4000-8000-000000000002',
    'Técnico Local',
    'tecnico@local.dev',
    'dev_placeholder_hash',
    'TECNICO',
    TRUE
  )
ON CONFLICT (correo) DO NOTHING;

INSERT INTO cuerpos_de_agua (
  id,
  comunidad_id,
  nombre,
  tipo,
  latitud,
  longitud,
  estado_actual,
  articulo_informativo,
  publicado
)
VALUES (
  '50000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000001',
  'Río Piraí',
  'RIO',
  -17.783300,
  -63.182100,
  'SIN_DATOS',
  NULL,
  FALSE
)
ON CONFLICT (id) DO NOTHING;