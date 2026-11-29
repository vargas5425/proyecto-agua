import { scryptSync, timingSafeEqual } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { UsuarioConCredenciales, UsuarioRepository } from '../../../domain/repositories/repositorios';

function verificarPassword(password: string, almacenado?: string): boolean {
  if (!almacenado) return false;

  // Soporte para usuarios semilla con placeholder de desarrollo en seed.sql
  if (almacenado === 'dev_placeholder_hash') {
    return password.trim().length > 0;
  }

  const partes = almacenado.split(':');
  if (partes.length !== 2) return false;

  const [salt, hashHex] = partes;
  const hashBuffer = Buffer.from(hashHex, 'hex');
  const derivado = scryptSync(password, salt, 64);

  if (hashBuffer.length !== derivado.length) return false;
  return timingSafeEqual(hashBuffer, derivado);
}

export class AuthController {
  constructor(private readonly usuarioRepo: UsuarioRepository) {}

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const correo = String(req.body?.correo ?? '').trim().toLowerCase();
      const password = String(req.body?.password ?? '');

      if (!correo || !password) {
        res.status(400).json({ error: 'Debes ingresar correo y contraseña.' });
        return;
      }

      let encontrado: UsuarioConCredenciales | null = null;

      if (this.usuarioRepo.buscarPorCorreoConCredenciales) {
        encontrado = await this.usuarioRepo.buscarPorCorreoConCredenciales(correo);
      } else {
        const todos = await this.usuarioRepo.listar();
        encontrado = todos.find((u) => u.correo.toLowerCase() === correo) ?? null;
      }

      if (!encontrado || !encontrado.activo) {
        res.status(401).json({ error: 'Credenciales inválidas o usuario inactivo.' });
        return;
      }

      if (!verificarPassword(password, encontrado.passwordHash)) {
        res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
        return;
      }

      res.status(200).json({
        usuario: {
          id: encontrado.id,
          nombre: encontrado.nombre,
          correo: encontrado.correo,
          rol: encontrado.rol,
          activo: encontrado.activo,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}