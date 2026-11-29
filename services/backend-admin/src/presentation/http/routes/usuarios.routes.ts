import { Router } from 'express';
import { UsuariosController } from '../controllers/usuarios.controller';
import { exigirRol } from '../middlewares/rol.middleware';

export function crearRutasUsuarios(controller: UsuariosController): Router {
  const router = Router();

  router.get('/usuarios', exigirRol('ADMINISTRADOR'), controller.listar);
  router.post('/usuarios', exigirRol('ADMINISTRADOR'), controller.crear);
  router.put('/usuarios/:id', exigirRol('ADMINISTRADOR'), controller.actualizar);
  router.patch('/usuarios/:id/estado', exigirRol('ADMINISTRADOR'), controller.cambiarEstado);

  return router;
}