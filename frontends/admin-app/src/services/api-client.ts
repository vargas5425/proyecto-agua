import type { SesionUsuario } from './types';

export const ADMIN_API_URL = import.meta.env.VITE_ADMIN_API_URL || '';
export const FILES_API_URL = import.meta.env.VITE_FILES_API_URL || '';
export const SESSION_STORAGE_KEY = 'calidad_agua_sesion';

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

export function getAuthHeaders(includeJson = true): Record<string, string> {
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