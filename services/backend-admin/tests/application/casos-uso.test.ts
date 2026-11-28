import { describe, expect, it, vi } from 'vitest';
import {
  EstadoCalidadAgua,
  TipoCuerpoAgua,
} from '../../src/domain/entities/modelos';
import {
  CuerpoDeAguaRepository,
  MuestreoRepository,
  SalidaDeCampoRepository,
} from '../../src/domain/repositories/repositorios';
import { GestionarSalidaCampoUseCase } from '../../src/application/use-cases/gestionar-salida-campo.use-case';
import { RegistrarMuestreoUseCase } from '../../src/application/use-cases/registrar-muestreo.use-case';
import { LiberarContenidoPublicoUseCase } from '../../src/application/use-cases/liberar-contenido-publico.use-case';

describe('Casos de uso - Aplicación', () => {
  const salidaMock: SalidaDeCampoRepository = {
    crear: vi.fn(async (s) => s),
    actualizar: vi.fn(async (s) => s),
    eliminar: vi.fn(async () => {}),
    buscarPorId: vi.fn(async (id) => ({
      id,
      descripcion: 'Muestreo matinal',
      fechaInicio: new Date('2026-12-01T08:00:00Z'),
      fechaFin: new Date('2026-12-01T14:00:00Z'),
      tecnicoIds: ['tec-1'],
      cuerpoAguaIds: ['cuerpo-1'],
    })),
    contarMuestreos: vi.fn(async () => 0),
    listarConFiltros: vi.fn(async () => []),
  };

  const cuerpoMock: CuerpoDeAguaRepository = {
    crear: vi.fn(async (c) => c),
    actualizar: vi.fn(async (c) => c),
    buscarPorId: vi.fn(async (id) => ({
      id,
      comunidadId: 'com-1',
      nombre: 'Río Piraí',
      tipo: 'RIO' as TipoCuerpoAgua,
      latitud: -17.7833,
      longitud: -63.1821,
      estadoActual: 'SIN_DATOS' as EstadoCalidadAgua,
      publicado: false,
      galeria: [],
    })),
    listarPublicos: vi.fn(async () => []),
  };

  const muestreoMock: MuestreoRepository = {
    crear: vi.fn(async (m) => m),
    marcarPublicado: vi.fn(async () => {}),
    listarPorCuerpoAgua: vi.fn(async () => []),
    listarPorComunidad: vi.fn(async () => []),
  };

  it('registra un muestreo calculando el caudal y dejándolo no publicado hasta liberación', async () => {
    const useCase = new RegistrarMuestreoUseCase(salidaMock, cuerpoMock, muestreoMock);

    const muestreo = await useCase.ejecutar({
      salidaCampoId: 'sal-1',
      cuerpoAguaId: 'cuerpo-1',
      tecnicoId: 'tec-1',
      turbidezNtu: 2.5,
      anchoMetros: 5,
      profundidadMediaMetros: 1.5,
      velocidadMediaMetrosPorSegundo: 0.8,
      ph: 7.4,
      oxigenoDisueltoMgL: 8.2,
      temperaturaCelsius: 22,
    });

    expect(muestreo.caudalM3PorSegundo).toBe(6);
    expect(muestreo.publicado).toBe(false);
    expect(muestreoMock.crear).toHaveBeenCalledTimes(1);
  });

  it('impide eliminar una salida de campo si ya tiene muestreos', async () => {
    const salidaConMuestreo: SalidaDeCampoRepository = {
      ...salidaMock,
      contarMuestreos: vi.fn(async () => 1),
    };

    const useCase = new GestionarSalidaCampoUseCase(salidaConMuestreo);

    await expect(useCase.eliminar('sal-1')).rejects.toThrow();
    expect(salidaConMuestreo.eliminar).not.toHaveBeenCalled();
  });

  it('permite al administrador liberar contenido y actualizar estado y artículo informativo', async () => {
    const useCase = new LiberarContenidoPublicoUseCase(cuerpoMock, muestreoMock);

    await useCase.ejecutar({
      cuerpoAguaId: 'cuerpo-1',
      muestreoId: 'mue-1',
      estadoActual: 'OPTIMO',
      articuloInformativo: 'Reporte verificado de calidad hídrica.',
    });

    expect(cuerpoMock.actualizar).toHaveBeenCalledTimes(1);
    expect(muestreoMock.marcarPublicado).toHaveBeenCalledWith('mue-1', true);
  });
});