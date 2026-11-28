export type RolUsuario = 'ADMINISTRADOR' | 'TECNICO';

export type TipoCuerpoAgua = 'RIO' | 'ARROYO' | 'LAGO' | 'HUMEDAL';

export type EstadoCalidadAgua =
  | 'SIN_DATOS'
  | 'OPTIMO'
  | 'ACEPTABLE'
  | 'PRECAUCION'
  | 'CRITICO';

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  activo: boolean;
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

export interface MedioAdjunto {
  id: string;
  url: string;
  tipo: 'IMAGEN' | 'VIDEO';
  descripcion?: string;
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

export interface SalidaDeCampo {
  id: string;
  descripcion: string;
  fechaInicio: Date;
  fechaFin: Date;
  tecnicoIds: string[];
  cuerpoAguaIds: string[];
}

export interface Muestreo {
  id: string;
  salidaCampoId: string;
  cuerpoAguaId: string;
  tecnicoId: string;
  fechaMuestreo: Date;
  turbidezNtu: number;
  anchoMetros: number;
  profundidadMediaMetros: number;
  velocidadMediaMetrosPorSegundo: number;
  caudalM3PorSegundo: number;
  ph: number;
  oxigenoDisueltoMgL: number;
  temperaturaCelsius: number;
  publicado: boolean;
  galeria: MedioAdjunto[];
}