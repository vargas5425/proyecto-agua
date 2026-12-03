import { ADMIN_API_URL, getAuthHeaders } from './api-client';
import type {
  Comunidad,
  CuerpoDeAgua,
  Departamento,
  MedioAdjunto,
  Municipio,
  TipoCuerpoAgua,
} from './types';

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