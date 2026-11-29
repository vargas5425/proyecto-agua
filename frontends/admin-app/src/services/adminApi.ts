export type RolUsuario = 'ADMINISTRADOR' | 'TECNICO';

export type EstadoCalidadAgua =
  | 'SIN_DATOS'
  | 'OPTIMO'
  | 'ACEPTABLE'
  | 'PRECAUCION'
  | 'CRITICO';

export type TipoCuerpoAgua = 'RIO' | 'ARROYO' | 'LAGO' | 'HUMEDAL';

export interface ArchivoSubido {
  id: string;
  nombreOriginal: string;
  nombreGuardado: string;
  tipo: 'IMAGEN' | 'VIDEO';
  url: string;
}

export interface MedioAdjunto {
  id: string;
  url: string;
  tipo: 'IMAGEN' | 'VIDEO';
  descripcion?: string;
}

export interface SalidaCampo {
  id: string;
  descripcion: string;
  fechaInicio: string;
  fechaFin: string;
  tecnicoIds: string[];
  cuerpoAguaIds: string[];
}

export interface Departamento {
  id: string;
  nombre: string;
}

export interface Municipio {
  id: string;
  departamentoId: string;
  nombre: string;
}

export interface Comunidad {
  id: string;
  municipioId: string;
  nombre: string;
}

export interface CuerpoDeAgua {
  id: string;
  comunidadId: string;
  nombre: string;
  tipo: TipoCuerpoAgua;
  latitud: number;
  longitud: number;
  estadoActual: EstadoCalidadAgua;
  articuloInformativo?: string;
  publicado: boolean;
  galeria: MedioAdjunto[];
}

export interface ClasificacionTurbidez {
  categoria: string;
  etiqueta: string;
  descripcion: string;
}

export interface AnalisisComunidadItem {
  muestreoId: string;
  salidaCampoId: string;
  cuerpoAguaId: string;
  cuerpoAguaNombre: string;
  cuerpoAguaTipo: TipoCuerpoAgua;
  tecnicoId: string;
  fechaMuestreo: string;
  turbidezNtu: number;
  clasificacionTurbidez: ClasificacionTurbidez;
  anchoMetros: number;
  profundidadMediaMetros: number;
  velocidadMediaMetrosPorSegundo: number;
  caudalM3PorSegundo: number;
  ph: number;
  oxigenoDisueltoMgL: number;
  temperaturaCelsius: number;
  publicado: boolean;
  totalEvidencias: number;
}

export interface ReporteComunidad {
  comunidadId: string;
  comunidadNombre: string;
  municipioId: string;
  municipioNombre: string;
  departamentoId: string;
  departamentoNombre: string;
  totalAnalisis: number;
  resumen: {
    turbidezPromedioNtu: number | null;
    caudalPromedioM3PorSegundo: number | null;
    phPromedio: number | null;
    oxigenoDisueltoPromedioMgL: number | null;
    temperaturaPromedioCelsius: number | null;
  };
  analisis: AnalisisComunidadItem[];
}

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  activo: boolean;
}

export interface SesionUsuario {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  activo: boolean;
}

export interface MuestreoResumen {
  id: string;
  cuerpoAguaId: string;
  fechaMuestreo: string;
  turbidezNtu: number;
  caudalM3PorSegundo: number;
  ph: number;
  publicado: boolean;
}

const ADMIN_API_URL = import.meta.env.VITE_ADMIN_API_URL || '';
const FILES_API_URL = import.meta.env.VITE_FILES_API_URL || '';
const SESSION_STORAGE_KEY = 'calidad_agua_sesion';

export function obtenerSesionGuardada(): SesionUsuario | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SesionUsuario;
    if (!parsed?.id || !parsed?.rol) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function guardarSesion(sesion: SesionUsuario): void {
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sesion));
}

export function cerrarSesion(): void {
  localStorage.removeItem(SESSION_STORAGE_KEY);
}

function getAuthHeaders(includeJson = true): Record<string, string> {
  const sesion = obtenerSesionGuardada();
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (sesion) {
    headers['x-user-role'] = sesion.rol;
    headers['x-user-id'] = sesion.id;
  }
  return headers;
}

export async function subirArchivosMultimedia(archivos: FileList): Promise<ArchivoSubido[]> {
  const formData = new FormData();
  Array.from(archivos).forEach((file) => {
    formData.append('archivos', file);
  });

  const res = await fetch(`${FILES_API_URL}/api/archivos/subir`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Error al subir archivos multimedia.');
  }
  return data.archivos;
}

export async function listarSalidasCampo(
  rol: RolUsuario,
  usuarioId: string,
  filtros?: {
    departamentoId?: string;
    cuerpoAguaId?: string;
    tecnicoId?: string;
  }
): Promise<SalidaCampo[]> {
  const params = new URLSearchParams();
  if (filtros?.departamentoId?.trim()) params.set('departamentoId', filtros.departamentoId.trim());
  if (filtros?.cuerpoAguaId?.trim()) params.set('cuerpoAguaId', filtros.cuerpoAguaId.trim());
  if (filtros?.tecnicoId?.trim()) params.set('tecnicoId', filtros.tecnicoId.trim());

  const query = params.toString();
  const url = `${ADMIN_API_URL}/api/salidas-campo${query ? `?${query}` : ''}`;

  const sesion = obtenerSesionGuardada();
  const res = await fetch(url, {
    headers: {
      'x-user-role': sesion?.rol || rol,
      'x-user-id': sesion?.id || usuarioId,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Error al listar las salidas de campo.');
  }
  return data;
}

export async function programarSalidaCampo(payload: {
  descripcion: string;
  fechaInicio: string;
  fechaFin: string;
  tecnicoIds: string[];
  cuerpoAguaIds: string[];
}) {
  const res = await fetch(`${ADMIN_API_URL}/api/salidas-campo`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Error al programar la salida de campo.');
  }
  return data;
}

export async function actualizarSalidaCampo(
  id: string,
  payload: {
    descripcion: string;
    fechaInicio: string;
    fechaFin: string;
    tecnicoIds: string[];
    cuerpoAguaIds: string[];
  }
): Promise<SalidaCampo> {
  const res = await fetch(`${ADMIN_API_URL}/api/salidas-campo/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Error al actualizar la salida de campo.');
  }
  return data;
}

export async function eliminarSalidaCampo(id: string): Promise<void> {
  const res = await fetch(`${ADMIN_API_URL}/api/salidas-campo/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(false),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'No se pudo eliminar la salida de campo.');
  }
}

export async function registrarMuestreo(
  tecnicoId: string,
  payload: {
    salidaCampoId: string;
    cuerpoAguaId: string;
    turbidezNtu: number;
    anchoMetros: number;
    profundidadMediaMetros: number;
    velocidadMediaMetrosPorSegundo: number;
    ph: number;
    oxigenoDisueltoMgL: number;
    temperaturaCelsius: number;
    galeria: Array<{ id: string; url: string; tipo: 'IMAGEN' | 'VIDEO'; descripcion?: string }>;
  }
) {
  const sesion = obtenerSesionGuardada();
  const res = await fetch(`${ADMIN_API_URL}/api/muestreos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-role': 'TECNICO',
      'x-user-id': sesion?.id || tecnicoId,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Error al registrar el muestreo.');
  }
  return data;
}

export async function liberarContenidoPublico(payload: {
  cuerpoAguaId: string;
  muestreoId?: string;
  estadoActual: EstadoCalidadAgua;
  articuloInformativo?: string;
}) {
  const res = await fetch(`${ADMIN_API_URL}/api/publicaciones/liberar`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Error al liberar contenido público.');
  }
  return data;
}

export async function listarDepartamentos(): Promise<Departamento[]> {
  const res = await fetch(`${ADMIN_API_URL}/api/departamentos`, {
    headers: getAuthHeaders(false),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al listar departamentos.');
  return data;
}

export async function crearDepartamento(nombre: string): Promise<Departamento> {
  const res = await fetch(`${ADMIN_API_URL}/api/departamentos`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ nombre }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al crear departamento.');
  return data;
}

export async function actualizarDepartamento(id: string, nombre: string): Promise<Departamento> {
  const res = await fetch(`${ADMIN_API_URL}/api/departamentos/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ nombre }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al actualizar departamento.');
  return data;
}

export async function listarMunicipios(departamentoId?: string): Promise<Municipio[]> {
  const qs = departamentoId?.trim()
    ? `?departamentoId=${encodeURIComponent(departamentoId.trim())}`
    : '';
  const res = await fetch(`${ADMIN_API_URL}/api/municipios${qs}`, {
    headers: getAuthHeaders(false),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al listar municipios.');
  return data;
}

export async function crearMunicipio(departamentoId: string, nombre: string): Promise<Municipio> {
  const res = await fetch(`${ADMIN_API_URL}/api/municipios`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ departamentoId, nombre }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al crear municipio.');
  return data;
}

export async function actualizarMunicipio(
  id: string,
  departamentoId: string,
  nombre: string
): Promise<Municipio> {
  const res = await fetch(`${ADMIN_API_URL}/api/municipios/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ departamentoId, nombre }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al actualizar municipio.');
  return data;
}

export async function listarComunidades(municipioId?: string): Promise<Comunidad[]> {
  const qs = municipioId?.trim() ? `?municipioId=${encodeURIComponent(municipioId.trim())}` : '';
  const res = await fetch(`${ADMIN_API_URL}/api/comunidades${qs}`, {
    headers: getAuthHeaders(false),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al listar comunidades.');
  return data;
}

export async function crearComunidad(municipioId: string, nombre: string): Promise<Comunidad> {
  const res = await fetch(`${ADMIN_API_URL}/api/comunidades`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ municipioId, nombre }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al crear comunidad.');
  return data;
}

export async function actualizarComunidad(
  id: string,
  municipioId: string,
  nombre: string
): Promise<Comunidad> {
  const res = await fetch(`${ADMIN_API_URL}/api/comunidades/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ municipioId, nombre }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al actualizar comunidad.');
  return data;
}

export async function listarCuerposAguaAdmin(): Promise<CuerpoDeAgua[]> {
  const res = await fetch(`${ADMIN_API_URL}/api/cuerpos-agua`, {
    headers: getAuthHeaders(false),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al listar cuerpos de agua.');
  return data;
}

export async function crearCuerpoAgua(payload: {
  comunidadId: string;
  nombre: string;
  tipo: TipoCuerpoAgua;
  latitud: number;
  longitud: number;
  galeria: MedioAdjunto[];
}): Promise<CuerpoDeAgua> {
  const res = await fetch(`${ADMIN_API_URL}/api/cuerpos-agua`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al crear cuerpo de agua.');
  return data;
}

export async function actualizarCuerpoAgua(
  id: string,
  payload: {
    comunidadId: string;
    nombre: string;
    tipo: TipoCuerpoAgua;
    latitud: number;
    longitud: number;
    galeria: MedioAdjunto[];
  }
): Promise<CuerpoDeAgua> {
  const res = await fetch(`${ADMIN_API_URL}/api/cuerpos-agua/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al actualizar cuerpo de agua.');
  return data;
}

export async function obtenerReporteComunidad(comunidadId: string): Promise<ReporteComunidad> {
  const res = await fetch(
    `${ADMIN_API_URL}/api/reportes/comunidad?comunidadId=${encodeURIComponent(comunidadId.trim())}`,
    {
      headers: getAuthHeaders(false),
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al generar el reporte de comunidad.');
  return data;
}

export async function listarUsuarios(): Promise<Usuario[]> {
  const res = await fetch(`${ADMIN_API_URL}/api/usuarios`, {
    headers: getAuthHeaders(false),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al listar usuarios.');
  return data;
}

export async function crearUsuario(payload: {
  nombre: string;
  correo: string;
  rol: RolUsuario;
  activo?: boolean;
  password?: string;
}): Promise<Usuario> {
  const res = await fetch(`${ADMIN_API_URL}/api/usuarios`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al crear usuario.');
  return data;
}

export async function actualizarUsuario(
  id: string,
  payload: {
    nombre: string;
    correo: string;
    rol: RolUsuario;
    activo: boolean;
    password?: string;
  }
): Promise<Usuario> {
  const res = await fetch(`${ADMIN_API_URL}/api/usuarios/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al actualizar usuario.');
  return data;
}

export async function cambiarEstadoUsuario(id: string, activo: boolean): Promise<Usuario> {
  const res = await fetch(`${ADMIN_API_URL}/api/usuarios/${id}/estado`, {
    method: 'PATCH',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ activo }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al actualizar estado del usuario.');
  return data;
}

export async function listarMuestreosPorCuerpoAgua(
  cuerpoAguaId: string
): Promise<MuestreoResumen[]> {
  const idLimpio = cuerpoAguaId.trim();
  if (!idLimpio) return [];

  const cuerpos = await listarCuerposAguaAdmin();
  const cuerpo = cuerpos.find((c) => c.id === idLimpio);
  if (!cuerpo?.comunidadId) return [];

  const reporte = await obtenerReporteComunidad(cuerpo.comunidadId);
  return reporte.analisis
    .filter((item) => item.cuerpoAguaId === idLimpio)
    .map((item) => ({
      id: item.muestreoId,
      cuerpoAguaId: item.cuerpoAguaId,
      fechaMuestreo: item.fechaMuestreo,
      turbidezNtu: item.turbidezNtu,
      caudalM3PorSegundo: item.caudalM3PorSegundo,
      ph: item.ph,
      publicado: item.publicado,
    }));
}