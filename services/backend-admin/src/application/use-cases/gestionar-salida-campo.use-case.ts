import { randomUUID } from 'crypto';
import { SalidaDeCampo } from '../../domain/entities/modelos';
import { SalidaDeCampoRepository } from '../../domain/repositories/repositorios';
import { asegurarSalidaCampoModificable } from '../../domain/rules/salida-campo.rule';
import {
  ActualizarSalidaCampoInput,
  ProgramarSalidaCampoInput,
} from '../dtos/operaciones.dto';

export class GestionarSalidaCampoUseCase {
  constructor(private readonly salidaRepo: SalidaDeCampoRepository) {}

  async programar(input: ProgramarSalidaCampoInput): Promise<SalidaDeCampo> {
    if (!input.descripcion.trim()) {
      throw new Error('La descripción de la salida de campo es obligatoria.');
    }
    if (input.fechaFin < input.fechaInicio) {
      throw new Error('La fecha final no puede ser anterior a la fecha de inicio.');
    }
    if (input.tecnicoIds.length === 0 || input.cuerpoAguaIds.length === 0) {
      throw new Error('Debe asignar al menos un técnico y un cuerpo de agua.');
    }

    const salida: SalidaDeCampo = {
      id: randomUUID(),
      descripcion: input.descripcion.trim(),
      fechaInicio: input.fechaInicio,
      fechaFin: input.fechaFin,
      tecnicoIds: input.tecnicoIds,
      cuerpoAguaIds: input.cuerpoAguaIds,
    };

    return this.salidaRepo.crear(salida);
  }

  async actualizar(input: ActualizarSalidaCampoInput): Promise<SalidaDeCampo> {
    const existente = await this.salidaRepo.buscarPorId(input.id);
    if (!existente) {
      throw new Error('La salida de campo no existe.');
    }

    const cantidadMuestreos = await this.salidaRepo.contarMuestreos(input.id);
    asegurarSalidaCampoModificable(cantidadMuestreos);

    if (input.fechaFin < input.fechaInicio) {
      throw new Error('La fecha final no puede ser anterior a la fecha de inicio.');
    }

    const actualizada: SalidaDeCampo = {
      ...existente,
      descripcion: input.descripcion.trim(),
      fechaInicio: input.fechaInicio,
      fechaFin: input.fechaFin,
      tecnicoIds: input.tecnicoIds,
      cuerpoAguaIds: input.cuerpoAguaIds,
    };

    return this.salidaRepo.actualizar(actualizada);
  }

  async eliminar(id: string): Promise<void> {
    const existente = await this.salidaRepo.buscarPorId(id);
    if (!existente) {
      throw new Error('La salida de campo no existe.');
    }

    const cantidadMuestreos = await this.salidaRepo.contarMuestreos(id);
    asegurarSalidaCampoModificable(cantidadMuestreos);

    await this.salidaRepo.eliminar(id);
  }

  async listar(filtros: {
    departamentoId?: string;
    cuerpoAguaId?: string;
    tecnicoId?: string;
  }): Promise<SalidaDeCampo[]> {
    return this.salidaRepo.listarConFiltros(filtros);
  }
}