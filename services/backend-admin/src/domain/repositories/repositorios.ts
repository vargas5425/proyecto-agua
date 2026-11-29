import {
  Comunidad,
  CuerpoDeAgua,
  Departamento,
  Muestreo,
  Municipio,
  SalidaDeCampo,
  Usuario,
} from '../entities/modelos';

export interface UsuarioConCredenciales extends Usuario {
  passwordHash?: string;
}

export interface UsuarioRepository {
  crear(usuario: Usuario & { password?: string }): Promise<Usuario>;
  actualizar(usuario: Usuario & { password?: string }): Promise<Usuario>;
  buscarPorId(id: string): Promise<Usuario | null>;
  buscarPorCorreoConCredenciales?(correo: string): Promise<UsuarioConCredenciales | null>;
  listar(): Promise<Usuario[]>;
}

export interface UbicacionRepository {
  listarDepartamentos(): Promise<Departamento[]>;
  crearDepartamento(dep: Departamento): Promise<Departamento>;
  actualizarDepartamento(dep: Departamento): Promise<Departamento>;
  listarMunicipios(departamentoId?: string): Promise<Municipio[]>;
  crearMunicipio(mun: Municipio): Promise<Municipio>;
  actualizarMunicipio(mun: Municipio): Promise<Municipio>;
  listarComunidades(municipioId?: string): Promise<Comunidad[]>;
  crearComunidad(com: Comunidad): Promise<Comunidad>;
  actualizarComunidad(com: Comunidad): Promise<Comunidad>;
}

export interface CuerpoDeAguaRepository {
  crear(cuerpo: CuerpoDeAgua): Promise<CuerpoDeAgua>;
  actualizar(cuerpo: CuerpoDeAgua): Promise<CuerpoDeAgua>;
  buscarPorId(id: string): Promise<CuerpoDeAgua | null>;
  listarTodos(): Promise<CuerpoDeAgua[]>;
  listarPublicos(): Promise<CuerpoDeAgua[]>;
}

export interface SalidaDeCampoRepository {
  crear(salida: SalidaDeCampo): Promise<SalidaDeCampo>;
  actualizar(salida: SalidaDeCampo): Promise<SalidaDeCampo>;
  eliminar(id: string): Promise<void>;
  buscarPorId(id: string): Promise<SalidaDeCampo | null>;
  contarMuestreos(salidaId: string): Promise<number>;
  listarConFiltros(filtros: {
    departamentoId?: string;
    cuerpoAguaId?: string;
    tecnicoId?: string;
  }): Promise<SalidaDeCampo[]>;
}

export interface MuestreoRepository {
  crear(muestreo: Muestreo): Promise<Muestreo>;
  marcarPublicado(muestreoId: string, publicado: boolean): Promise<void>;
  listarPorCuerpoAgua(cuerpoAguaId: string, soloPublicados: boolean): Promise<Muestreo[]>;
  listarPorComunidad(comunidadId: string): Promise<Muestreo[]>;
}