import { NextFunction, Response } from 'express';
import { GestionarSalidaCampoUseCase } from '../../../application/use-cases/gestionar-salida-campo.use-case';
import { RegistrarMuestreoUseCase } from '../../../application/use-cases/registrar-muestreo.use-case';
import { LiberarContenidoPublicoUseCase } from '../../../application/use-cases/liberar-contenido-publico.use-case';
import {
  CuerpoDeAguaRepository,
  MuestreoRepository,
  UbicacionRepository,
} from '../../../domain/repositories/repositorios';
import { RequestConUsuario } from '../middlewares/rol.middleware';

export class OperacionesController {
  constructor(
    private readonly gestionarSalidaUseCase: GestionarSalidaCampoUseCase,
    private readonly registrarMuestreoUseCase: RegistrarMuestreoUseCase,
    private readonly liberarContenidoUseCase: LiberarContenidoPublicoUseCase,
    private readonly cuerpoRepo: CuerpoDeAguaRepository,
    private readonly muestreoRepo: MuestreoRepository,
    private readonly ubicacionRepo: UbicacionRepository
  ) {}

  crearSalidaCampo = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { descripcion, fechaInicio, fechaFin, tecnicoIds, cuerpoAguaIds } = req.body;
      const salida = await this.gestionarSalidaUseCase.programar({
        descripcion,
        fechaInicio: new Date(fechaInicio),
        fechaFin: new Date(fechaFin),
        tecnicoIds: Array.isArray(tecnicoIds) ? tecnicoIds : [],
        cuerpoAguaIds: Array.isArray(cuerpoAguaIds) ? cuerpoAguaIds : [],
      });
      res.status(201).json(salida);
    } catch (error) {
      next(error);
    }
  };

  actualizarSalidaCampo = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = String(req.params.id);
      const { descripcion, fechaInicio, fechaFin, tecnicoIds, cuerpoAguaIds } = req.body;
      const salida = await this.gestionarSalidaUseCase.actualizar({
        id,
        descripcion,
        fechaInicio: new Date(fechaInicio),
        fechaFin: new Date(fechaFin),
        tecnicoIds: Array.isArray(tecnicoIds) ? tecnicoIds : [],
        cuerpoAguaIds: Array.isArray(cuerpoAguaIds) ? cuerpoAguaIds : [],
      });
      res.status(200).json(salida);
    } catch (error) {
      next(error);
    }
  };

  eliminarSalidaCampo = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = String(req.params.id);
      await this.gestionarSalidaUseCase.eliminar(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  registrarMuestreo = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const {
        salidaCampoId,
        cuerpoAguaId,
        turbidezNtu,
        anchoMetros,
        profundidadMediaMetros,
        velocidadMediaMetrosPorSegundo,
        ph,
        oxigenoDisueltoMgL,
        temperaturaCelsius,
        galeria,
      } = req.body;

      const tecnicoId = req.usuarioActual?.id || req.body.tecnicoId;

      const muestreo = await this.registrarMuestreoUseCase.ejecutar({
        salidaCampoId,
        cuerpoAguaId,
        tecnicoId,
        turbidezNtu: Number(turbidezNtu),
        anchoMetros: Number(anchoMetros),
        profundidadMediaMetros: Number(profundidadMediaMetros),
        velocidadMediaMetrosPorSegundo: Number(velocidadMediaMetrosPorSegundo),
        ph: Number(ph),
        oxigenoDisueltoMgL: Number(oxigenoDisueltoMgL),
        temperaturaCelsius: Number(temperaturaCelsius),
        galeria,
      });

      res.status(201).json(muestreo);
    } catch (error) {
      next(error);
    }
  };

  liberarContenidoPublico = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { cuerpoAguaId, muestreoId, estadoActual, articuloInformativo } = req.body;
      await this.liberarContenidoUseCase.ejecutar({
        cuerpoAguaId,
        muestreoId,
        estadoActual,
        articuloInformativo,
      });
      res.status(200).json({ mensaje: 'Contenido liberado para la vista pública.' });
    } catch (error) {
      next(error);
    }
  };

  listarCuerposAguaPublicos = async (
    _req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const [cuerposPublicos, departamentos, municipios, comunidades] = await Promise.all([
        this.cuerpoRepo.listarPublicos(),
        this.ubicacionRepo.listarDepartamentos(),
        this.ubicacionRepo.listarMunicipios(),
        this.ubicacionRepo.listarComunidades(),
      ]);

      const depPorId = new Map(departamentos.map((d) => [d.id, d.nombre]));
      const munPorId = new Map(municipios.map((m) => [m.id, m]));
      const comPorId = new Map(comunidades.map((c) => [c.id, c]));

      const resultado = await Promise.all(
        cuerposPublicos.map(async (cuerpo) => {
          const muestreosPublicados = await this.muestreoRepo.listarPorCuerpoAgua(
            cuerpo.id,
            true
          );
          const galeriaMuestreos = muestreosPublicados.flatMap((m) => m.galeria);

          const comunidadObj = comPorId.get(cuerpo.comunidadId);
          const municipioObj = comunidadObj ? munPorId.get(comunidadObj.municipioId) : undefined;
          const departamentoNombre = municipioObj
            ? depPorId.get(municipioObj.departamentoId) ?? 'Sin departamento'
            : 'Sin departamento';

          return {
            id: cuerpo.id,
            nombre: cuerpo.nombre,
            tipo: cuerpo.tipo,
            departamento: departamentoNombre,
            municipio: municipioObj?.nombre ?? 'Sin municipio',
            comunidad: comunidadObj?.nombre ?? cuerpo.comunidadId,
            latitud: cuerpo.latitud,
            longitud: cuerpo.longitud,
            estadoActual: cuerpo.estadoActual,
            articuloInformativo: cuerpo.articuloInformativo,
            galeria: [...cuerpo.galeria, ...galeriaMuestreos],
            historialMuestreos: muestreosPublicados.map((m) => ({
              id: m.id,
              fechaMuestreo: m.fechaMuestreo,
              turbidezNtu: m.turbidezNtu,
              caudalM3PorSegundo: m.caudalM3PorSegundo,
              ph: m.ph,
              oxigenoDisueltoMgL: m.oxigenoDisueltoMgL,
              temperaturaCelsius: m.temperaturaCelsius,
            })),
          };
        })
      );

      res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  };

  listarSalidasCampo = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rol = req.usuarioActual?.rol;
      const usuarioId = req.usuarioActual?.id;

      const departamentoId =
        typeof req.query.departamentoId === 'string' && req.query.departamentoId.trim()
          ? req.query.departamentoId.trim()
          : undefined;

      const cuerpoAguaId =
        typeof req.query.cuerpoAguaId === 'string' && req.query.cuerpoAguaId.trim()
          ? req.query.cuerpoAguaId.trim()
          : undefined;

      const tecnicoId =
        rol === 'TECNICO'
          ? usuarioId
          : typeof req.query.tecnicoId === 'string' && req.query.tecnicoId.trim()
            ? req.query.tecnicoId.trim()
            : undefined;

      const salidas = await this.gestionarSalidaUseCase.listar({
        departamentoId,
        cuerpoAguaId,
        tecnicoId,
      });

      res.status(200).json(salidas);
    } catch (error) {
      next(error);
    }
  };
}