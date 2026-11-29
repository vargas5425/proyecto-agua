import { NextFunction, Response } from 'express';
import { GestionarUsuariosUseCase } from '../../../application/use-cases/gestionar-usuarios.use-case';
import { RequestConUsuario } from '../middlewares/rol.middleware';

export class UsuariosController {
  constructor(private readonly gestionarUsuariosUseCase: GestionarUsuariosUseCase) {}

  listar = async (
    _req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const usuarios = await this.gestionarUsuariosUseCase.listar();
      res.status(200).json(usuarios);
    } catch (error) {
      next(error);
    }
  };

  crear = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const creado = await this.gestionarUsuariosUseCase.crear({
        nombre: String(req.body?.nombre ?? ''),
        correo: String(req.body?.correo ?? ''),
        rol: req.body?.rol,
        activo: req.body?.activo !== undefined ? Boolean(req.body.activo) : true,
        password: typeof req.body?.password === 'string' ? req.body.password : undefined,
      });
      res.status(201).json(creado);
    } catch (error) {
      next(error);
    }
  };

  actualizar = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const existente = await this.gestionarUsuariosUseCase.listar();
      const actual = existente.find((u) => u.id === String(req.params.id));
      const actualizado = await this.gestionarUsuariosUseCase.actualizar({
        id: String(req.params.id),
        nombre: String(req.body?.nombre ?? ''),
        correo: String(req.body?.correo ?? ''),
        rol: req.body?.rol,
        activo:
          req.body?.activo !== undefined
            ? Boolean(req.body.activo)
            : (actual?.activo ?? true),
        password: typeof req.body?.password === 'string' ? req.body.password : undefined,
      });
      res.status(200).json(actualizado);
    } catch (error) {
      next(error);
    }
  };

  cambiarEstado = async (
    req: RequestConUsuario,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const actualizado = await this.gestionarUsuariosUseCase.cambiarEstadoActivo(
        String(req.params.id),
        Boolean(req.body?.activo)
      );
      res.status(200).json(actualizado);
    } catch (error) {
      next(error);
    }
  };
}