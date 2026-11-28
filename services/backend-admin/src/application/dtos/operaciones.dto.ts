import { EstadoCalidadAgua, MedioAdjunto } from '../../domain/entities/modelos';

export interface ProgramarSalidaCampoInput {
  descripcion: string;
  fechaInicio: Date;
  fechaFin: Date;
  tecnicoIds: string[];
  cuerpoAguaIds: string[];
}

export interface ActualizarSalidaCampoInput {
  id: string;
  descripcion: string;
  fechaInicio: Date;
  fechaFin: Date;
  tecnicoIds: string[];
  cuerpoAguaIds: string[];
}

export interface RegistrarMuestreoInput {
  salidaCampoId: string;
  cuerpoAguaId: string;
  tecnicoId: string;
  turbidezNtu: number;
  anchoMetros: number;
  profundidadMediaMetros: number;
  velocidadMediaMetrosPorSegundo: number;
  ph: number;
  oxigenoDisueltoMgL: number;
  temperaturaCelsius: number;
  galeria?: MedioAdjunto[];
}

export interface LiberarContenidoCuerpoAguaInput {
  cuerpoAguaId: string;
  muestreoId?: string;
  estadoActual: EstadoCalidadAgua;
  articuloInformativo?: string;
}

export interface CrearDepartamentoInput {
  nombre: string;
}

export interface ActualizarDepartamentoInput {
  id: string;
  nombre: string;
}

export interface CrearMunicipioInput {
  departamentoId: string;
  nombre: string;
}

export interface ActualizarMunicipioInput {
  id: string;
  departamentoId: string;
  nombre: string;
}

export interface CrearComunidadInput {
  municipioId: string;
  nombre: string;
}

export interface ActualizarComunidadInput {
  id: string;
  municipioId: string;
  nombre: string;
}

export interface CrearCuerpoDeAguaInput {
  comunidadId: string;
  nombre: string;
  tipo: 'RIO' | 'ARROYO' | 'LAGO' | 'HUMEDAL';
  latitud: number;
  longitud: number;
  galeria?: MedioAdjunto[];
}

export interface ActualizarCuerpoDeAguaInput {
  id: string;
  comunidadId: string;
  nombre: string;
  tipo: 'RIO' | 'ARROYO' | 'LAGO' | 'HUMEDAL';
  latitud: number;
  longitud: number;
  galeria?: MedioAdjunto[];
}