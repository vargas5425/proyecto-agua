import { NextFunction, Response } from 'express';
import { GestionarUbicacionesUseCase } from '../../../application/use-cases/gestionar-ubicaciones.use-case';
import { GenerarReporteComunidadUseCase } from '../../../application/use-cases/generar-reporte-comunidad.use-case';
import { RequestConUsuario } from '../middlewares/rol.middleware';

export class UbicacionesController {
  constructor(
    private readonly gestionarUbicacionesUseCase: GestionarUbicacionesUseCase,
    private readonly generarReporteComunidadUseCase?: GenerarReporteComunidadUseCase
  ) {}

  listarDepartamentos = async (
    _req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const data = await this.gestionarUbicacionesUseCase.listarDepartamentos();
      res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };

  crearDepartamento = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const creado = await this.gestionarUbicacionesUseCase.crearDepartamento({
        nombre: String(req.body?.nombre ?? ''),
      });
      res.status(201).json(creado);
    } catch (error) {
      next(error);
    }
  };

  actualizarDepartamento = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const actualizado = await this.gestionarUbicacionesUseCase.actualizarDepartamento({
        id: String(req.params.id),
        nombre: String(req.body?.nombre ?? ''),
      });
      res.status(200).json(actualizado);
    } catch (error) {
      next(error);
    }
  };

  listarMunicipios = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const departamentoId =
        typeof req.query.departamentoId === 'string' && req.query.departamentoId.trim()
          ? req.query.departamentoId.trim()
          : undefined;
      const data = await this.gestionarUbicacionesUseCase.listarMunicipios(departamentoId);
      res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };

  crearMunicipio = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const creado = await this.gestionarUbicacionesUseCase.crearMunicipio({
        departamentoId: String(req.body?.departamentoId ?? ''),
        nombre: String(req.body?.nombre ?? ''),
      });
      res.status(201).json(creado);
    } catch (error) {
      next(error);
    }
  };

  actualizarMunicipio = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const actualizado = await this.gestionarUbicacionesUseCase.actualizarMunicipio({
        id: String(req.params.id),
        departamentoId: String(req.body?.departamentoId ?? ''),
        nombre: String(req.body?.nombre ?? ''),
      });
      res.status(200).json(actualizado);
    } catch (error) {
      next(error);
    }
  };

  listarComunidades = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const municipioId =
        typeof req.query.municipioId === 'string' && req.query.municipioId.trim()
          ? req.query.municipioId.trim()
          : undefined;
      const data = await this.gestionarUbicacionesUseCase.listarComunidades(municipioId);
      res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };

  crearComunidad = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const creado = await this.gestionarUbicacionesUseCase.crearComunidad({
        municipioId: String(req.body?.municipioId ?? ''),
        nombre: String(req.body?.nombre ?? ''),
      });
      res.status(201).json(creado);
    } catch (error) {
      next(error);
    }
  };

  actualizarComunidad = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const actualizado = await this.gestionarUbicacionesUseCase.actualizarComunidad({
        id: String(req.params.id),
        municipioId: String(req.body?.municipioId ?? ''),
        nombre: String(req.body?.nombre ?? ''),
      });
      res.status(200).json(actualizado);
    } catch (error) {
      next(error);
    }
  };

  listarCuerposAgua = async (
    _req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const data = await this.gestionarUbicacionesUseCase.listarCuerposAgua();
      res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };

  crearCuerpoAgua = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const creado = await this.gestionarUbicacionesUseCase.crearCuerpoAgua({
        comunidadId: String(req.body?.comunidadId ?? ''),
        nombre: String(req.body?.nombre ?? ''),
        tipo: req.body?.tipo,
        latitud: Number(req.body?.latitud),
        longitud: Number(req.body?.longitud),
        galeria: Array.isArray(req.body?.galeria) ? req.body.galeria : [],
      });
      res.status(201).json(creado);
    } catch (error) {
      next(error);
    }
  };

  actualizarCuerpoAgua = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const actualizado = await this.gestionarUbicacionesUseCase.actualizarCuerpoAgua({
        id: String(req.params.id),
        comunidadId: String(req.body?.comunidadId ?? ''),
        nombre: String(req.body?.nombre ?? ''),
        tipo: req.body?.tipo,
        latitud: Number(req.body?.latitud),
        longitud: Number(req.body?.longitud),
        galeria: Array.isArray(req.body?.galeria) ? req.body.galeria : undefined,
      });
      res.status(200).json(actualizado);
    } catch (error) {
      next(error);
    }
  };

  obtenerReporteComunidad = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!this.generarReporteComunidadUseCase) {
        res.status(500).json({ error: 'Caso de uso de reporte no configurado.' });
        return;
      }
      const comunidadId = String(req.query.comunidadId ?? req.params.comunidadId ?? '');
      const reporte = await this.generarReporteComunidadUseCase.ejecutar(comunidadId);
      res.status(200).json(reporte);
    } catch (error) {
      next(error);
    }
  };
}