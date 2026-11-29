import express from 'express';
import cors from 'cors';
import {
  Comunidad,
  CuerpoDeAgua,
  Departamento,
  Muestreo,
  Municipio,
  SalidaDeCampo,
  Usuario,
} from './domain/entities/modelos';
import {
  CuerpoDeAguaRepository,
  MuestreoRepository,
  SalidaDeCampoRepository,
  UbicacionRepository,
  UsuarioRepository,
} from './domain/repositories/repositorios';
import { GestionarSalidaCampoUseCase } from './application/use-cases/gestionar-salida-campo.use-case';
import { RegistrarMuestreoUseCase } from './application/use-cases/registrar-muestreo.use-case';
import { LiberarContenidoPublicoUseCase } from './application/use-cases/liberar-contenido-publico.use-case';
import { GestionarUbicacionesUseCase } from './application/use-cases/gestionar-ubicaciones.use-case';
import { GenerarReporteComunidadUseCase } from './application/use-cases/generar-reporte-comunidad.use-case';
import { GestionarUsuariosUseCase } from './application/use-cases/gestionar-usuarios.use-case';
import { pool } from './infrastructure/db/pool';
import {
  PostgresCuerpoDeAguaRepository,
  PostgresMuestreoRepository,
  PostgresSalidaDeCampoRepository,
  PostgresUbicacionRepository,
  PostgresUsuarioRepository,
} from './infrastructure/db/postgres-repositorios';
import { AuthController } from './presentation/http/controllers/auth.controller';
import { OperacionesController } from './presentation/http/controllers/operaciones.controller';
import { UbicacionesController } from './presentation/http/controllers/ubicaciones.controller';
import { UsuariosController } from './presentation/http/controllers/usuarios.controller';
import { crearRutasOperaciones } from './presentation/http/routes/operaciones.routes';
import { crearRutasUbicaciones } from './presentation/http/routes/ubicaciones.routes';
import { crearRutasUsuarios } from './presentation/http/routes/usuarios.routes';
import { extraerUsuarioSimulado } from './presentation/http/middlewares/rol.middleware';
import { manejarErrores } from './presentation/http/middlewares/error.middleware';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(extraerUsuarioSimulado);

  const usarPostgres = process.env.USE_POSTGRES === 'true';

  const salidas = new Map<string, SalidaDeCampo>();
  const departamentos = new Map<string, Departamento>();
  const municipios = new Map<string, Municipio>();
  const comunidades = new Map<string, Comunidad>();
  const cuerpos = new Map<string, CuerpoDeAgua>([
    [
      'cuerpo-1',
      {
        id: 'cuerpo-1',
        comunidadId: 'com-1',
        nombre: 'Río Piraí',
        tipo: 'RIO',
        latitud: -17.7833,
        longitud: -63.1821,
        estadoActual: 'SIN_DATOS',
        publicado: false,
        galeria: [],
      },
    ],
  ]);
  const muestreos: Muestreo[] = [];
  const usuarios = new Map<string, Usuario & { passwordHash?: string }>([
    [
      '40000000-0000-4000-8000-000000000001',
      {
        id: '40000000-0000-4000-8000-000000000001',
        nombre: 'Administrador Local',
        correo: 'admin@local.dev',
        passwordHash: 'dev_placeholder_hash',
        rol: 'ADMINISTRADOR',
        activo: true,
      },
    ],
    [
      '40000000-0000-4000-8000-000000000002',
      {
        id: '40000000-0000-4000-8000-000000000002',
        nombre: 'Técnico Local',
        correo: 'tecnico@local.dev',
        passwordHash: 'dev_placeholder_hash',
        rol: 'TECNICO',
        activo: true,
      },
    ],
  ]);

  const ubicacionRepo: UbicacionRepository = usarPostgres
    ? new PostgresUbicacionRepository(pool)
    : {
        listarDepartamentos: async () => Array.from(departamentos.values()),
        crearDepartamento: async (dep) => {
          departamentos.set(dep.id, dep);
          return dep;
        },
        actualizarDepartamento: async (dep) => {
          departamentos.set(dep.id, dep);
          return dep;
        },
        listarMunicipios: async (departamentoId) =>
          Array.from(municipios.values()).filter(
            (m) => !departamentoId || m.departamentoId === departamentoId
          ),
        crearMunicipio: async (mun) => {
          municipios.set(mun.id, mun);
          return mun;
        },
        actualizarMunicipio: async (mun) => {
          municipios.set(mun.id, mun);
          return mun;
        },
        listarComunidades: async (municipioId) =>
          Array.from(comunidades.values()).filter(
            (c) => !municipioId || c.municipioId === municipioId
          ),
        crearComunidad: async (com) => {
          comunidades.set(com.id, com);
          return com;
        },
        actualizarComunidad: async (com) => {
          comunidades.set(com.id, com);
          return com;
        },
      };

  const salidaRepo: SalidaDeCampoRepository = usarPostgres
    ? new PostgresSalidaDeCampoRepository(pool)
    : {
        crear: async (s: SalidaDeCampo) => {
          salidas.set(s.id, s);
          return s;
        },
        actualizar: async (s: SalidaDeCampo) => {
          salidas.set(s.id, s);
          return s;
        },
        eliminar: async (id: string) => {
          salidas.delete(id);
        },
        buscarPorId: async (id: string) => salidas.get(id) ?? null,
        contarMuestreos: async (salidaId: string) =>
          muestreos.filter((m) => m.salidaCampoId === salidaId).length,
        listarConFiltros: async () => Array.from(salidas.values()),
      };

  const cuerpoRepo: CuerpoDeAguaRepository = usarPostgres
    ? new PostgresCuerpoDeAguaRepository(pool)
    : {
        crear: async (c: CuerpoDeAgua) => {
          cuerpos.set(c.id, c);
          return c;
        },
        actualizar: async (c: CuerpoDeAgua) => {
          cuerpos.set(c.id, c);
          return c;
        },
        buscarPorId: async (id: string) => cuerpos.get(id) ?? null,
        listarTodos: async () => Array.from(cuerpos.values()),
        listarPublicos: async () => Array.from(cuerpos.values()).filter((c) => c.publicado),
      };

  const muestreoRepo: MuestreoRepository = usarPostgres
    ? new PostgresMuestreoRepository(pool)
    : {
        crear: async (m: Muestreo) => {
          muestreos.push(m);
          return m;
        },
        marcarPublicado: async (muestreoId: string, publicado: boolean) => {
          const encontrado = muestreos.find((m) => m.id === muestreoId);
          if (encontrado) {
            encontrado.publicado = publicado;
          }
        },
        listarPorCuerpoAgua: async (cuerpoAguaId: string, soloPublicados: boolean) =>
          muestreos.filter(
            (m) => m.cuerpoAguaId === cuerpoAguaId && (!soloPublicados || m.publicado)
          ),
        listarPorComunidad: async () => muestreos,
      };

  const usuarioRepo: UsuarioRepository = usarPostgres
    ? new PostgresUsuarioRepository(pool)
    : {
        crear: async (u: Usuario) => {
          usuarios.set(u.id, u);
          return u;
        },
        actualizar: async (u: Usuario) => {
          usuarios.set(u.id, u);
          return u;
        },
        buscarPorId: async (id: string) => usuarios.get(id) ?? null,
        buscarPorCorreoConCredenciales: async (correo: string) =>
          Array.from(usuarios.values()).find(
            (u) => u.correo.toLowerCase() === correo.trim().toLowerCase()
          ) ?? null,
        listar: async () => Array.from(usuarios.values()),
      };

  const gestionarSalidaUseCase = new GestionarSalidaCampoUseCase(salidaRepo);
  const registrarMuestreoUseCase = new RegistrarMuestreoUseCase(
    salidaRepo,
    cuerpoRepo,
    muestreoRepo
  );
  const liberarContenidoUseCase = new LiberarContenidoPublicoUseCase(
    cuerpoRepo,
    muestreoRepo
  );
  const gestionarUbicacionesUseCase = new GestionarUbicacionesUseCase(
    ubicacionRepo,
    cuerpoRepo
  );
  const generarReporteComunidadUseCase = new GenerarReporteComunidadUseCase(
    muestreoRepo,
    cuerpoRepo,
    ubicacionRepo
  );
  const gestionarUsuariosUseCase = new GestionarUsuariosUseCase(usuarioRepo);

  const authController = new AuthController(usuarioRepo);

  const operacionesController = new OperacionesController(
    gestionarSalidaUseCase,
    registrarMuestreoUseCase,
    liberarContenidoUseCase,
    cuerpoRepo,
    muestreoRepo,
    ubicacionRepo
  );

  const ubicacionesController = new UbicacionesController(
    gestionarUbicacionesUseCase,
    generarReporteComunidadUseCase
  );

  const usuariosController = new UsuariosController(gestionarUsuariosUseCase);

  app.get('/health', (_req, res) => {
    res.status(200).json({
      service: 'backend-admin',
      architecture: ['domain', 'application', 'infrastructure', 'presentation'],
      persistence: usarPostgres ? 'postgresql' : 'memory',
      status: 'ok',
    });
  });

  app.post('/api/auth/login', authController.login);
  app.use('/api', crearRutasOperaciones(operacionesController));
  app.use('/api', crearRutasUbicaciones(ubicacionesController));
  app.use('/api', crearRutasUsuarios(usuariosController));
  app.use(manejarErrores);

  return app;
}