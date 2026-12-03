import { randomBytes, scryptSync } from 'crypto';
import { Pool } from 'pg';
import { Usuario } from '../../domain/entities/modelos';
import {
  UsuarioConCredenciales,
  UsuarioRepository,
} from '../../domain/repositories/repositorios';

function generarPasswordHash(password?: string): string {
  const clave =
    password && password.trim().length > 0
      ? password.trim()
      : randomBytes(16).toString('hex');
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(clave, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export class PostgresUsuarioRepository implements UsuarioRepository {
  constructor(private readonly db: Pool) {}

  async crear(usuario: Usuario & { password?: string }): Promise<Usuario> {
    const passwordHash = generarPasswordHash(usuario.password);
    await this.db.query(
      `INSERT INTO usuarios (id, nombre, correo, password_hash, rol, activo)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        usuario.id,
        usuario.nombre,
        usuario.correo,
        passwordHash,
        usuario.rol,
        usuario.activo,
      ]
    );
    return {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      activo: usuario.activo,
    };
  }

  async actualizar(usuario: Usuario & { password?: string }): Promise<Usuario> {
    if (usuario.password && usuario.password.trim().length > 0) {
      const passwordHash = generarPasswordHash(usuario.password);
      await this.db.query(
        `UPDATE usuarios
         SET nombre = $2,
             correo = $3,
             password_hash = $4,
             rol = $5,
             activo = $6
         WHERE id = $1`,
        [
          usuario.id,
          usuario.nombre,
          usuario.correo,
          passwordHash,
          usuario.rol,
          usuario.activo,
        ]
      );
    } else {
      await this.db.query(
        `UPDATE usuarios
         SET nombre = $2,
             correo = $3,
             rol = $4,
             activo = $5
         WHERE id = $1`,
        [
          usuario.id,
          usuario.nombre,
          usuario.correo,
          usuario.rol,
          usuario.activo,
        ]
      );
    }

    return {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      activo: usuario.activo,
    };
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const res = await this.db.query(
      `SELECT id, nombre, correo, rol, activo
       FROM usuarios
       WHERE id = $1`,
      [id]
    );
    if (res.rowCount === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      nombre: row.nombre,
      correo: row.correo,
      rol: row.rol,
      activo: Boolean(row.activo),
    };
  }

  async buscarPorCorreoConCredenciales(
    correo: string
  ): Promise<UsuarioConCredenciales | null> {
    const res = await this.db.query(
      `SELECT id, nombre, correo, password_hash, rol, activo
       FROM usuarios
       WHERE LOWER(correo) = LOWER($1)
       LIMIT 1`,
      [correo.trim()]
    );
    if (res.rowCount === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      nombre: row.nombre,
      correo: row.correo,
      passwordHash: row.password_hash,
      rol: row.rol,
      activo: Boolean(row.activo),
    };
  }

  async listar(): Promise<Usuario[]> {
    const res = await this.db.query(
      `SELECT id, nombre, correo, rol, activo
       FROM usuarios
       ORDER BY nombre ASC`
    );
    return res.rows.map((row) => ({
      id: row.id,
      nombre: row.nombre,
      correo: row.correo,
      rol: row.rol,
      activo: Boolean(row.activo),
    }));
  }
}