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

const ADMIN_API_URL = import.meta.env.VITE_ADMIN_API_URL || '';
const FILES_API_URL = import.meta.env.VITE_FILES_API_URL || '';

const ADMIN_HEADERS = {
  'Content-Type': 'application/json',
  'x-user-role': 'ADMINISTRADOR',
  'x-user-id': '40000000-0000-4000-8000-000000000001',
};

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

  const res = await fetch(url, {
    headers: {
      'x-user-role': rol,
      'x-user-id':
        usuarioId ||
        (rol === 'ADMINISTRADOR'
          ? '40000000-0000-4000-8000-000000000001'
          : '40000000-0000-4000-8000-000000000002'),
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
    headers: ADMIN_HEADERS,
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
    headers: ADMIN_HEADERS,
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
    headers: {
      'x-user-role': 'ADMINISTRADOR',
      'x-user-id': '40000000-0000-4000-8000-000000000001',
    },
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
  const res = await fetch(`${ADMIN_API_URL}/api/muestreos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-role': 'TECNICO',
      'x-user-id': tecnicoId,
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
    headers: ADMIN_HEADERS,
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
    headers: ADMIN_HEADERS,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al listar departamentos.');
  return data;
}

export async function crearDepartamento(nombre: string): Promise<Departamento> {
  const res = await fetch(`${ADMIN_API_URL}/api/departamentos`, {
    method: 'POST',
    headers: ADMIN_HEADERS,
    body: JSON.stringify({ nombre }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al crear departamento.');
  return data;
}

export async function actualizarDepartamento(id: string, nombre: string): Promise<Departamento> {
  const res = await fetch(`${ADMIN_API_URL}/api/departamentos/${id}`, {
    method: 'PUT',
    headers: ADMIN_HEADERS,
    body: JSON.stringify({ nombre }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al actualizar departamento.');
  return data;
}

export async function listarMunicipios(departamentoId?: string): Promise<Municipio[]> {
  const qs = departamentoId?.trim() ? `?departamentoId=${encodeURIComponent(departamentoId.trim())}` : '';
  const res = await fetch(`${ADMIN_API_URL}/api/municipios${qs}`, {
    headers: ADMIN_HEADERS,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al listar municipios.');
  return data;
}

export async function crearMunicipio(departamentoId: string, nombre: string): Promise<Municipio> {
  const res = await fetch(`${ADMIN_API_URL}/api/municipios`, {
    method: 'POST',
    headers: ADMIN_HEADERS,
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
    headers: ADMIN_HEADERS,
    body: JSON.stringify({ departamentoId, nombre }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al actualizar municipio.');
  return data;
}

export async function listarComunidades(municipioId?: string): Promise<Comunidad[]> {
  const qs = municipioId?.trim() ? `?municipioId=${encodeURIComponent(municipioId.trim())}` : '';
  const res = await fetch(`${ADMIN_API_URL}/api/comunidades${qs}`, {
    headers: ADMIN_HEADERS,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al listar comunidades.');
  return data;
}

export async function crearComunidad(municipioId: string, nombre: string): Promise<Comunidad> {
  const res = await fetch(`${ADMIN_API_URL}/api/comunidades`, {
    method: 'POST',
    headers: ADMIN_HEADERS,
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
    headers: ADMIN_HEADERS,
    body: JSON.stringify({ municipioId, nombre }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al actualizar comunidad.');
  return data;
}

export async function listarCuerposAguaAdmin(): Promise<CuerpoDeAgua[]> {
  const res = await fetch(`${ADMIN_API_URL}/api/cuerpos-agua`, {
    headers: ADMIN_HEADERS,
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
    headers: ADMIN_HEADERS,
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
    headers: ADMIN_HEADERS,
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al actualizar cuerpo de agua.');
  return data;
}