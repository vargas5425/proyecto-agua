import {
  ADMIN_API_URL,
  getAuthHeaders,
  obtenerSesionGuardada,
} from './api-client';
import { listarCuerposAguaAdmin } from './ubicacionesApi';
import type {
  EstadoCalidadAgua,
  MuestreoResumen,
  ReporteComunidad,
  RolUsuario,
  SalidaCampo,
} from './types';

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