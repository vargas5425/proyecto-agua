export type TipoCuerpoAgua = 'RIO' | 'ARROYO' | 'LAGO' | 'HUMEDAL';

export type EstadoCalidadAgua =
  | 'SIN_DATOS'
  | 'OPTIMO'
  | 'ACEPTABLE'
  | 'PRECAUCION'
  | 'CRITICO';

export interface MedioAdjunto {
  id: string;
  url: string;
  tipo: 'IMAGEN' | 'VIDEO';
  descripcion?: string;
}

export interface MuestreoPublico {
  id: string;
  fechaMuestreo: string;
  turbidezNtu: number;
  caudalM3PorSegundo: number;
  ph: number;
  oxigenoDisueltoMgL: number;
  temperaturaCelsius: number;
}

export interface CuerpoDeAguaPublico {
  id: string;
  nombre: string;
  tipo: TipoCuerpoAgua;
  departamento: string;
  municipio: string;
  comunidad: string;
  latitud: number;
  longitud: number;
  estadoActual: EstadoCalidadAgua;
  articuloInformativo?: string;
  galeria: MedioAdjunto[];
  historialMuestreos: MuestreoPublico[];
}