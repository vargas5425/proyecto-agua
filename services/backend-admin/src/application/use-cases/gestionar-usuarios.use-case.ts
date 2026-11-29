import { randomUUID } from 'crypto';
import { RolUsuario, Usuario } from '../../domain/entities/modelos';
import { UsuarioRepository } from '../../domain/repositories/repositorios';

export interface CrearUsuarioInput {
  nombre: string;
  correo: string;
  rol: RolUsuario;
  activo?: boolean;
  password?: string;
}

export interface ActualizarUsuarioInput {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  activo: boolean;
  password?: string;
}

const ROLES_VALIDOS: RolUsuario[] = ['ADMINISTRADOR', 'TECNICO'];

export class GestionarUsuariosUseCase {
  constructor(private readonly usuarioRepo: UsuarioRepository) {}

  async listar(): Promise<Usuario[]> {
    return this.usuarioRepo.listar();
  }

  async crear(input: CrearUsuarioInput): Promise<Usuario> {
    const nombre = input.nombre.trim();
    const correo = input.correo.trim().toLowerCase();

    if (!nombre || !correo) {
      throw new Error('El nombre y el correo electrónico son obligatorios.');
    }
    if (!correo.includes('@')) {
      throw new Error('El correo electrónico no tiene un formato válido.');
    }
    if (!ROLES_VALIDOS.includes(input.rol)) {
      throw new Error('El rol debe ser ADMINISTRADOR o TECNICO.');
    }

    const existentes = await this.usuarioRepo.listar();
    if (existentes.some((u) => u.correo.toLowerCase() === correo)) {
      throw new Error('Ya existe un usuario registrado con ese correo electrónico.');
    }

    const nuevo: Usuario & { password?: string } = {
      id: randomUUID(),
      nombre,
      correo,
      rol: input.rol,
      activo: input.activo ?? true,
      password: input.password,
    };

    return this.usuarioRepo.crear(nuevo);
  }

  async actualizar(input: ActualizarUsuarioInput): Promise<Usuario> {
    const existente = await this.usuarioRepo.buscarPorId(input.id);
    if (!existente) {
      throw new Error('El usuario especificado no existe.');
    }

    const nombre = input.nombre.trim();
    const correo = input.correo.trim().toLowerCase();

    if (!nombre || !correo) {
      throw new Error('El nombre y el correo electrónico son obligatorios.');
    }
    if (!correo.includes('@')) {
      throw new Error('El correo electrónico no tiene un formato válido.');
    }
    if (!ROLES_VALIDOS.includes(input.rol)) {
      throw new Error('El rol debe ser ADMINISTRADOR o TECNICO.');
    }

    const existentes = await this.usuarioRepo.listar();
    if (existentes.some((u) => u.id !== input.id && u.correo.toLowerCase() === correo)) {
      throw new Error('Otro usuario ya utiliza ese correo electrónico.');
    }

    const actualizado: Usuario & { password?: string } = {
      id: existente.id,
      nombre,
      correo,
      rol: input.rol,
      activo: Boolean(input.activo),
      password: input.password,
    };

    return this.usuarioRepo.actualizar(actualizado);
  }

  async cambiarEstadoActivo(id: string, activo: boolean): Promise<Usuario> {
    const existente = await this.usuarioRepo.buscarPorId(id);
    if (!existente) {
      throw new Error('El usuario especificado no existe.');
    }

    return this.usuarioRepo.actualizar({
      ...existente,
      activo: Boolean(activo),
    });
  }
}