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