import { randomUUID } from 'crypto';
import {
  Comunidad,
  CuerpoDeAgua,
  Departamento,
  MedioAdjunto,
  Municipio,
  TipoCuerpoAgua,
} from '../../domain/entities/modelos';
import {
  CuerpoDeAguaRepository,
  UbicacionRepository,
} from '../../domain/repositories/repositorios';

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
  tipo: TipoCuerpoAgua;
  latitud: number;
  longitud: number;
  galeria?: MedioAdjunto[];
}

export interface ActualizarCuerpoDeAguaInput {
  id: string;
  comunidadId: string;
  nombre: string;
  tipo: TipoCuerpoAgua;
  latitud: number;
  longitud: number;
  galeria?: MedioAdjunto[];
}

const TIPOS_VALIDOS: TipoCuerpoAgua[] = ['RIO', 'ARROYO', 'LAGO', 'HUMEDAL'];

export class GestionarUbicacionesUseCase {
  constructor(
    private readonly ubicacionRepo: UbicacionRepository,
    private readonly cuerpoRepo: CuerpoDeAguaRepository
  ) {}

  async listarDepartamentos(): Promise<Departamento[]> {
    return this.ubicacionRepo.listarDepartamentos();
  }

  async crearDepartamento(input: CrearDepartamentoInput): Promise<Departamento> {
    if (!input.nombre.trim()) {
      throw new Error('El nombre del departamento es obligatorio.');
    }
    return this.ubicacionRepo.crearDepartamento({
      id: randomUUID(),
      nombre: input.nombre.trim(),
    });
  }

  async actualizarDepartamento(input: ActualizarDepartamentoInput): Promise<Departamento> {
    if (!input.nombre.trim()) {
      throw new Error('El nombre del departamento es obligatorio.');
    }
    return this.ubicacionRepo.actualizarDepartamento({
      id: input.id,
      nombre: input.nombre.trim(),
    });
  }

  async listarMunicipios(departamentoId?: string): Promise<Municipio[]> {
    return this.ubicacionRepo.listarMunicipios(departamentoId);
  }

  async crearMunicipio(input: CrearMunicipioInput): Promise<Municipio> {
    if (!input.departamentoId.trim() || !input.nombre.trim()) {
      throw new Error('El departamento y el nombre del municipio son obligatorios.');
    }
    return this.ubicacionRepo.crearMunicipio({
      id: randomUUID(),
      departamentoId: input.departamentoId.trim(),
      nombre: input.nombre.trim(),
    });
  }

  async actualizarMunicipio(input: ActualizarMunicipioInput): Promise<Municipio> {
    if (!input.departamentoId.trim() || !input.nombre.trim()) {
      throw new Error('El departamento y el nombre del municipio son obligatorios.');
    }
    return this.ubicacionRepo.actualizarMunicipio({
      id: input.id,
      departamentoId: input.departamentoId.trim(),
      nombre: input.nombre.trim(),
    });
  }

  async listarComunidades(municipioId?: string): Promise<Comunidad[]> {
    return this.ubicacionRepo.listarComunidades(municipioId);
  }

  async crearComunidad(input: CrearComunidadInput): Promise<Comunidad> {
    if (!input.municipioId.trim() || !input.nombre.trim()) {
      throw new Error('El municipio y el nombre de la comunidad son obligatorios.');
    }
    return this.ubicacionRepo.crearComunidad({
      id: randomUUID(),
      municipioId: input.municipioId.trim(),
      nombre: input.nombre.trim(),
    });
  }

  async actualizarComunidad(input: ActualizarComunidadInput): Promise<Comunidad> {
    if (!input.municipioId.trim() || !input.nombre.trim()) {
      throw new Error('El municipio y el nombre de la comunidad son obligatorios.');
    }
    return this.ubicacionRepo.actualizarComunidad({
      id: input.id,
      municipioId: input.municipioId.trim(),
      nombre: input.nombre.trim(),
    });
  }

  async listarCuerposAgua(): Promise<CuerpoDeAgua[]> {
    return this.cuerpoRepo.listarTodos();
  }

  async crearCuerpoAgua(input: CrearCuerpoDeAguaInput): Promise<CuerpoDeAgua> {
    if (!input.comunidadId.trim() || !input.nombre.trim()) {
      throw new Error('La comunidad y el nombre del cuerpo de agua son obligatorios.');
    }
    if (!TIPOS_VALIDOS.includes(input.tipo)) {
      throw new Error('El tipo de cuerpo de agua debe ser RIO, ARROYO, LAGO o HUMEDAL.');
    }
    if (Number.isNaN(input.latitud) || Number.isNaN(input.longitud)) {
      throw new Error('La latitud y longitud deben ser números válidos.');
    }

    const cuerpo: CuerpoDeAgua = {
      id: randomUUID(),
      comunidadId: input.comunidadId.trim(),
      nombre: input.nombre.trim(),
      tipo: input.tipo,
      latitud: input.latitud,
      longitud: input.longitud,
      estadoActual: 'SIN_DATOS',
      publicado: false,
      galeria: input.galeria ?? [],
    };

    return this.cuerpoRepo.crear(cuerpo);
  }

  async actualizarCuerpoAgua(input: ActualizarCuerpoDeAguaInput): Promise<CuerpoDeAgua> {
    const existente = await this.cuerpoRepo.buscarPorId(input.id);
    if (!existente) {
      throw new Error('El cuerpo de agua no existe.');
    }
    if (!input.comunidadId.trim() || !input.nombre.trim()) {
      throw new Error('La comunidad y el nombre del cuerpo de agua son obligatorios.');
    }
    if (!TIPOS_VALIDOS.includes(input.tipo)) {
      throw new Error('El tipo de cuerpo de agua debe ser RIO, ARROYO, LAGO o HUMEDAL.');
    }
    if (Number.isNaN(input.latitud) || Number.isNaN(input.longitud)) {
      throw new Error('La latitud y longitud deben ser números válidos.');
    }

    const actualizada: CuerpoDeAgua = {
      ...existente,
      comunidadId: input.comunidadId.trim(),
      nombre: input.nombre.trim(),
      tipo: input.tipo,
      latitud: input.latitud,
      longitud: input.longitud,
      galeria: input.galeria !== undefined ? input.galeria : existente.galeria,
    };

    return this.cuerpoRepo.actualizar(actualizada);
  }
}