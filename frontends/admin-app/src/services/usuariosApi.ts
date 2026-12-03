import { ADMIN_API_URL, getAuthHeaders } from './api-client';
import type { RolUsuario, Usuario } from './types';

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