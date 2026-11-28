import { randomUUID } from 'crypto';
import { Muestreo } from '../../domain/entities/modelos';
import {
  CuerpoDeAguaRepository,
  MuestreoRepository,
  SalidaDeCampoRepository,
} from '../../domain/repositories/repositorios';
import { calcularCaudal } from '../../domain/rules/caudal.rule';
import { validarParametrosInvestigacion } from '../../domain/rules/parametros-agua.rule';
import { clasificarTurbidezNtu } from '../../domain/rules/turbidez.rule';
import { RegistrarMuestreoInput } from '../dtos/operaciones.dto';

export class RegistrarMuestreoUseCase {
  constructor(
    private readonly salidaRepo: SalidaDeCampoRepository,
    private readonly cuerpoAguaRepo: CuerpoDeAguaRepository,
    private readonly muestreoRepo: MuestreoRepository
  ) {}

  async ejecutar(input: RegistrarMuestreoInput): Promise<Muestreo> {
    const salida = await this.salidaRepo.buscarPorId(input.salidaCampoId);
    if (!salida) {
      throw new Error('La salida de campo indicada no existe.');
    }

    const asignado = salida.tecnicoIds.includes(input.tecnicoId);
    if (!asignado) {
      throw new Error('El técnico no está asignado a esta salida de campo.');
    }

    const cuerpoAgua = await this.cuerpoAguaRepo.buscarPorId(input.cuerpoAguaId);
    if (!cuerpoAgua) {
      throw new Error('El cuerpo de agua indicado no existe.');
    }

    clasificarTurbidezNtu(input.turbidezNtu);
    validarParametrosInvestigacion({
      ph: input.ph,
      oxigenoDisueltoMgL: input.oxigenoDisueltoMgL,
      temperaturaCelsius: input.temperaturaCelsius,
    });

    const caudal = calcularCaudal({
      anchoMetros: input.anchoMetros,
      profundidadMediaMetros: input.profundidadMediaMetros,
      velocidadMediaMetrosPorSegundo: input.velocidadMediaMetrosPorSegundo,
    });

    // Queda en publicado = false hasta que el administrador libere el contenido
    const muestreo: Muestreo = {
      id: randomUUID(),
      salidaCampoId: input.salidaCampoId,
      cuerpoAguaId: input.cuerpoAguaId,
      tecnicoId: input.tecnicoId,
      fechaMuestreo: new Date(),
      turbidezNtu: input.turbidezNtu,
      anchoMetros: input.anchoMetros,
      profundidadMediaMetros: input.profundidadMediaMetros,
      velocidadMediaMetrosPorSegundo: input.velocidadMediaMetrosPorSegundo,
      caudalM3PorSegundo: caudal.caudalM3PorSegundo,
      ph: input.ph,
      oxigenoDisueltoMgL: input.oxigenoDisueltoMgL,
      temperaturaCelsius: input.temperaturaCelsius,
      publicado: false,
      galeria: input.galeria ?? [],
    };

    return this.muestreoRepo.crear(muestreo);
  }
}