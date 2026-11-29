import { Router } from 'express';
import { UbicacionesController } from '../controllers/ubicaciones.controller';
import { exigirRol } from '../middlewares/rol.middleware';

export function crearRutasUbicaciones(controller: UbicacionesController): Router {
  const router = Router();

  router.get(
    '/departamentos',
    exigirRol('ADMINISTRADOR', 'TECNICO'),
    controller.listarDepartamentos
  );
  router.get(
    '/municipios',
    exigirRol('ADMINISTRADOR', 'TECNICO'),
    controller.listarMunicipios
  );
  router.get(
    '/comunidades',
    exigirRol('ADMINISTRADOR', 'TECNICO'),
    controller.listarComunidades
  );
  router.get(
    '/cuerpos-agua',
    exigirRol('ADMINISTRADOR', 'TECNICO'),
    controller.listarCuerposAgua
  );

  router.post(
    '/departamentos',
    exigirRol('ADMINISTRADOR'),
    controller.crearDepartamento
  );
  router.put(
    '/departamentos/:id',
    exigirRol('ADMINISTRADOR'),
    controller.actualizarDepartamento
  );

  router.post(
    '/municipios',
    exigirRol('ADMINISTRADOR'),
    controller.crearMunicipio
  );
  router.put(
    '/municipios/:id',
    exigirRol('ADMINISTRADOR'),
    controller.actualizarMunicipio
  );

  router.post(
    '/comunidades',
    exigirRol('ADMINISTRADOR'),
    controller.crearComunidad
  );
  router.put(
    '/comunidades/:id',
    exigirRol('ADMINISTRADOR'),
    controller.actualizarComunidad
  );

  router.post(
    '/cuerpos-agua',
    exigirRol('ADMINISTRADOR'),
    controller.crearCuerpoAgua
  );
  router.put(
    '/cuerpos-agua/:id',
    exigirRol('ADMINISTRADOR'),
    controller.actualizarCuerpoAgua
  );

  router.get(
    '/reportes/comunidad',
    exigirRol('ADMINISTRADOR', 'TECNICO'),
    controller.obtenerReporteComunidad
  );

  return router;
}