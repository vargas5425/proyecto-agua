import type { CuerpoDeAguaPublico } from '../types/agua';

export type RolUsuario = 'ADMINISTRADOR' | 'TECNICO';

export interface SesionUsuario {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  activo: boolean;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const SESSION_STORAGE_KEY = 'calidad_agua_sesion';

const DATOS_EJEMPLO_PUBLICOS: CuerpoDeAguaPublico[] = [
  {
    id: 'cuerpo-1',
    nombre: 'Río Piraí',
    tipo: 'RIO',
    departamento: 'Santa Cruz',
    municipio: 'Santa Cruz de la Sierra',
    comunidad: 'Espejos / La Guardia',
    latitud: -17.7833,
    longitud: -63.1821,
    estadoActual: 'ACEPTABLE',
    articuloInformativo:
      'Análisis verificado y liberado por administración: parámetros de pH, oxígeno disuelto y temperatura dentro de rangos estables para monitoreo preventivo.',
    galeria: [
      {
        id: 'med-1',
        url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
        tipo: 'IMAGEN',
        descripcion: 'Vista general del cauce durante la jornada de campo.',
      },
    ],
    historialMuestreos: [
      {
        id: 'mue-1',
        fechaMuestreo: '2026-11-20T10:30:00Z',
        turbidezNtu: 4.2,
        caudalM3PorSegundo: 6.0,
        ph: 7.3,
        oxigenoDisueltoMgL: 7.9,
        temperaturaCelsius: 22.4,
      },
    ],
  },
];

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

export async function iniciarSesion(correo: string, password: string): Promise<SesionUsuario> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo, password }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.usuario) {
    throw new Error(data.error || 'No se pudo iniciar sesión.');
  }

  const usuario = data.usuario as SesionUsuario;
  guardarSesion(usuario);
  return usuario;
}

export async function obtenerCuerposDeAguaPublicos(): Promise<CuerpoDeAguaPublico[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/publico/cuerpos-agua`);
    if (!response.ok) {
      return DATOS_EJEMPLO_PUBLICOS;
    }
    const data = await response.json();
    return Array.isArray(data) && data.length > 0 ? data : DATOS_EJEMPLO_PUBLICOS;
  } catch {
    return DATOS_EJEMPLO_PUBLICOS;
  }
}