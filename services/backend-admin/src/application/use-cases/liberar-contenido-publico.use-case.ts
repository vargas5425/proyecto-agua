import {
  CuerpoDeAguaRepository,
  MuestreoRepository,
} from '../../domain/repositories/repositorios';
import { LiberarContenidoCuerpoAguaInput } from '../dtos/operaciones.dto';

export class LiberarContenidoPublicoUseCase {
  constructor(
    private readonly cuerpoAguaRepo: CuerpoDeAguaRepository,
    private readonly muestreoRepo: MuestreoRepository
  ) {}

  async ejecutar(input: LiberarContenidoCuerpoAguaInput): Promise<void> {
    const cuerpo = await this.cuerpoAguaRepo.buscarPorId(input.cuerpoAguaId);
    if (!cuerpo) {
      throw new Error('El cuerpo de agua no existe.');
    }

    cuerpo.estadoActual = input.estadoActual;
    cuerpo.publicado = true;
    if (input.articuloInformativo !== undefined) {
      cuerpo.articuloInformativo = input.articuloInformativo;
    }

    await this.cuerpoAguaRepo.actualizar(cuerpo);

    if (input.muestreoId) {
      await this.muestreoRepo.marcarPublicado(input.muestreoId, true);
    }
  }
}