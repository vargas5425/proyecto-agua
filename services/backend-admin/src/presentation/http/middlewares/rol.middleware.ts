import { NextFunction, Request, Response } from 'express';
import { RolUsuario } from '../../../domain/entities/modelos';

export interface RequestConUsuario extends Request {
  usuarioActual?: {
    id: string;
    rol: RolUsuario;
  };
}

export function extraerUsuarioSimulado(
  req: RequestConUsuario,
  _res: Response,
  next: NextFunction
): void {
  const rolHeader = req.header('x-user-role');
  const idHeader = req.header('x-user-id');

  if (rolHeader === 'ADMINISTRADOR' || rolHeader === 'TECNICO') {
    req.usuarioActual = {
      id: idHeader || (rolHeader === 'ADMINISTRADOR' ? 'admin-1' : 'tec-1'),
      rol: rolHeader,
    };
  }

  next();
}

export function exigirRol(...rolesPermitidos: RolUsuario[]) {
  return (req: RequestConUsuario, res: Response, next: NextFunction): void => {
    if (!req.usuarioActual) {
      res.status(401).json({
        error: 'No autenticado. Envía los encabezados x-user-role y x-user-id.',
      });
      return;
    }

    if (!rolesPermitidos.includes(req.usuarioActual.rol)) {
      res.status(403).json({
        error: 'Acceso denegado para el rol del usuario.',
      });
      return;
    }

    next();
  };
}