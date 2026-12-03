import express from 'express';
import cors from 'cors';
import { composeApplication } from './composition';
import { crearRutasOperaciones } from './presentation/http/routes/operaciones.routes';
import { crearRutasUbicaciones } from './presentation/http/routes/ubicaciones.routes';
import { crearRutasUsuarios } from './presentation/http/routes/usuarios.routes';
import { extraerUsuarioSimulado } from './presentation/http/middlewares/rol.middleware';
import { manejarErrores } from './presentation/http/middlewares/error.middleware';

export function createApp() {
  const app = express();
  const deps = composeApplication();

  app.use(cors());
  app.use(express.json());
  app.use(extraerUsuarioSimulado);

  app.get('/health', (_req, res) => {
    res.status(200).json({
      service: 'backend-admin',
      architecture: ['domain', 'application', 'infrastructure', 'presentation'],
      persistence: deps.usarPostgres ? 'postgresql' : 'memory',
      status: 'ok',
    });
  });

  app.post('/api/auth/login', deps.authController.login);
  app.use('/api', crearRutasOperaciones(deps.operacionesController));
  app.use('/api', crearRutasUbicaciones(deps.ubicacionesController));
  app.use('/api', crearRutasUsuarios(deps.usuariosController));
  app.use(manejarErrores);

  return app;
}