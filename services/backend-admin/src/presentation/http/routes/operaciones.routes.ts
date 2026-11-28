import { Router } from 'express';
import { OperacionesController } from '../controllers/operaciones.controller';
import { exigirRol } from '../middlewares/rol.middleware';

export function crearRutasOperaciones(controller: OperacionesController): Router {
  const router = Router();

  // Rutas exclusivas de ADMINISTRADOR
  router.post(
    '/salidas-campo',
    exigirRol('ADMINISTRADOR'),
    controller.crearSalidaCampo
  );
  router.put(
    '/salidas-campo/:id',
    exigirRol('ADMINISTRADOR'),
    controller.actualizarSalidaCampo
  );
  router.delete(
    '/salidas-campo/:id',
    exigirRol('ADMINISTRADOR'),
    controller.eliminarSalidaCampo
  );
  router.post(
    '/publicaciones/liberar',
    exigirRol('ADMINISTRADOR'),
    controller.liberarContenidoPublico
  );

  // Ruta para TECNICO (o ADMINISTRADOR si corresponde)
  router.post(
    '/muestreos',
    exigirRol('TECNICO', 'ADMINISTRADOR'),
    controller.registrarMuestreo
  );

  router.get(
    '/publico/cuerpos-agua', 
    controller.listarCuerposAguaPublicos
  );

  router.get(
    '/salidas-campo',
    exigirRol('ADMINISTRADOR', 'TECNICO'),
    controller.listarSalidasCampo
  );

  return router;
}