import { Pool } from 'pg';
import { Comunidad, Departamento, Municipio } from '../../domain/entities/modelos';
import { UbicacionRepository } from '../../domain/repositories/repositorios';

export class PostgresUbicacionRepository implements UbicacionRepository {
  constructor(private readonly db: Pool) {}

  async listarDepartamentos(): Promise<Departamento[]> {
    const res = await this.db.query(`SELECT id, nombre FROM departamentos ORDER BY nombre ASC`);
    return res.rows.map((r) => ({ id: r.id, nombre: r.nombre }));
  }

  async crearDepartamento(dep: Departamento): Promise<Departamento> {
    await this.db.query(`INSERT INTO departamentos (id, nombre) VALUES ($1, $2)`, [
      dep.id,
      dep.nombre,
    ]);
    return dep;
  }

  async actualizarDepartamento(dep: Departamento): Promise<Departamento> {
    await this.db.query(`UPDATE departamentos SET nombre = $2 WHERE id = $1`, [
      dep.id,
      dep.nombre,
    ]);
    return dep;
  }

  async listarMunicipios(departamentoId?: string): Promise<Municipio[]> {
    const res = departamentoId
      ? await this.db.query(
          `SELECT id, departamento_id, nombre FROM municipios WHERE departamento_id = $1 ORDER BY nombre ASC`,
          [departamentoId]
        )
      : await this.db.query(`SELECT id, departamento_id, nombre FROM municipios ORDER BY nombre ASC`);

    return res.rows.map((r) => ({
      id: r.id,
      departamentoId: r.departamento_id,
      nombre: r.nombre,
    }));
  }

  async crearMunicipio(mun: Municipio): Promise<Municipio> {
    await this.db.query(
      `INSERT INTO municipios (id, departamento_id, nombre) VALUES ($1, $2, $3)`,
      [mun.id, mun.departamentoId, mun.nombre]
    );
    return mun;
  }

  async actualizarMunicipio(mun: Municipio): Promise<Municipio> {
    await this.db.query(
      `UPDATE municipios SET departamento_id = $2, nombre = $3 WHERE id = $1`,
      [mun.id, mun.departamentoId, mun.nombre]
    );
    return mun;
  }

  async listarComunidades(municipioId?: string): Promise<Comunidad[]> {
    const res = municipioId
      ? await this.db.query(
          `SELECT id, municipio_id, nombre FROM comunidades WHERE municipio_id = $1 ORDER BY nombre ASC`,
          [municipioId]
        )
      : await this.db.query(`SELECT id, municipio_id, nombre FROM comunidades ORDER BY nombre ASC`);

    return res.rows.map((r) => ({
      id: r.id,
      municipioId: r.municipio_id,
      nombre: r.nombre,
    }));
  }

  async crearComunidad(com: Comunidad): Promise<Comunidad> {
    await this.db.query(
      `INSERT INTO comunidades (id, municipio_id, nombre) VALUES ($1, $2, $3)`,
      [com.id, com.municipioId, com.nombre]
    );
    return com;
  }

  async actualizarComunidad(com: Comunidad): Promise<Comunidad> {
    await this.db.query(
      `UPDATE comunidades SET municipio_id = $2, nombre = $3 WHERE id = $1`,
      [com.id, com.municipioId, com.nombre]
    );
    return com;
  }
}