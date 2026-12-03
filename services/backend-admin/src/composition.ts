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
import { PostgresCuerpoDeAguaRepository } from './infrastructure/db/postgres-cuerpos.repository';
import { PostgresSalidaDeCampoRepository } from './infrastructure/db/postgres-salidas.repository';
import { PostgresMuestreoRepository } from './infrastructure/db/postgres-muestreos.repository';
import { PostgresUbicacionRepository } from './infrastructure/db/postgres-ubicaciones.repository';
import { PostgresUsuarioRepository } from './infrastructure/db/postgres-usuarios.repository';
import { AuthController } from './presentation/http/controllers/auth.controller';
import { OperacionesController } from './presentation/http/controllers/operaciones.controller';
import { UbicacionesController } from './presentation/http/controllers/ubicaciones.controller';
import { UsuariosController } from './presentation/http/controllers/usuarios.controller';

export interface AppDependencies {
  usarPostgres: boolean;
  authController: AuthController;
  operacionesController: OperacionesController;
  ubicacionesController: UbicacionesController;
  usuariosController: UsuariosController;
}

function crearRepositoriosEnMemoria() {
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

  const ubicacionRepo: UbicacionRepository = {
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

  const salidaRepo: SalidaDeCampoRepository = {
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

  const cuerpoRepo: CuerpoDeAguaRepository = {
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

  const muestreoRepo: MuestreoRepository = {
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

  const usuarioRepo: UsuarioRepository = {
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

  return {
    ubicacionRepo,
    salidaRepo,
    cuerpoRepo,
    muestreoRepo,
    usuarioRepo,
  };
}

export function composeApplication(): AppDependencies {
  const usarPostgres = process.env.USE_POSTGRES === 'true';

  const repos = usarPostgres
    ? {
        ubicacionRepo: new PostgresUbicacionRepository(pool),
        salidaRepo: new PostgresSalidaDeCampoRepository(pool),
        cuerpoRepo: new PostgresCuerpoDeAguaRepository(pool),
        muestreoRepo: new PostgresMuestreoRepository(pool),
        usuarioRepo: new PostgresUsuarioRepository(pool),
      }
    : crearRepositoriosEnMemoria();

  const gestionarSalidaUseCase = new GestionarSalidaCampoUseCase(repos.salidaRepo);
  const registrarMuestreoUseCase = new RegistrarMuestreoUseCase(
    repos.salidaRepo,
    repos.cuerpoRepo,
    repos.muestreoRepo
  );
  const liberarContenidoUseCase = new LiberarContenidoPublicoUseCase(
    repos.cuerpoRepo,
    repos.muestreoRepo
  );
  const gestionarUbicacionesUseCase = new GestionarUbicacionesUseCase(
    repos.ubicacionRepo,
    repos.cuerpoRepo
  );
  const generarReporteComunidadUseCase = new GenerarReporteComunidadUseCase(
    repos.muestreoRepo,
    repos.cuerpoRepo,
    repos.ubicacionRepo
  );
  const gestionarUsuariosUseCase = new GestionarUsuariosUseCase(repos.usuarioRepo);

  const authController = new AuthController(repos.usuarioRepo);
  const operacionesController = new OperacionesController(
    gestionarSalidaUseCase,
    registrarMuestreoUseCase,
    liberarContenidoUseCase,
    repos.cuerpoRepo,
    repos.muestreoRepo,
    repos.ubicacionRepo
  );
  const ubicacionesController = new UbicacionesController(
    gestionarUbicacionesUseCase,
    generarReporteComunidadUseCase
  );
  const usuariosController = new UsuariosController(gestionarUsuariosUseCase);

  return {
    usarPostgres,
    authController,
    operacionesController,
    ubicacionesController,
    usuariosController,
  };
}