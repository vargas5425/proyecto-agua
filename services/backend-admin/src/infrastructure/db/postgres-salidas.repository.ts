import { Pool } from 'pg';
import { SalidaDeCampo } from '../../domain/entities/modelos';
import { SalidaDeCampoRepository } from '../../domain/repositories/repositorios';

export class PostgresSalidaDeCampoRepository implements SalidaDeCampoRepository {
  constructor(private readonly db: Pool) {}

  async crear(salida: SalidaDeCampo): Promise<SalidaDeCampo> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO salidas_de_campo (id, descripcion, fecha_inicio, fecha_fin)
         VALUES ($1, $2, $3, $4)`,
        [salida.id, salida.descripcion, salida.fechaInicio, salida.fechaFin]
      );

      for (const tecnicoId of salida.tecnicoIds) {
        await client.query(
          `INSERT INTO salida_campo_tecnicos (salida_campo_id, tecnico_id)
           VALUES ($1, $2)`,
          [salida.id, tecnicoId]
        );
      }

      for (const cuerpoId of salida.cuerpoAguaIds) {
        await client.query(
          `INSERT INTO salida_campo_cuerpos_agua (salida_campo_id, cuerpo_agua_id)
           VALUES ($1, $2)`,
          [salida.id, cuerpoId]
        );
      }

      await client.query('COMMIT');
      return salida;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async actualizar(salida: SalidaDeCampo): Promise<SalidaDeCampo> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `UPDATE salidas_de_campo
         SET descripcion = $2, fecha_inicio = $3, fecha_fin = $4
         WHERE id = $1`,
        [salida.id, salida.descripcion, salida.fechaInicio, salida.fechaFin]
      );

      await client.query(`DELETE FROM salida_campo_tecnicos WHERE salida_campo_id = $1`, [
        salida.id,
      ]);
      for (const tecnicoId of salida.tecnicoIds) {
        await client.query(
          `INSERT INTO salida_campo_tecnicos (salida_campo_id, tecnico_id)
           VALUES ($1, $2)`,
          [salida.id, tecnicoId]
        );
      }

      await client.query(`DELETE FROM salida_campo_cuerpos_agua WHERE salida_campo_id = $1`, [
        salida.id,
      ]);
      for (const cuerpoId of salida.cuerpoAguaIds) {
        await client.query(
          `INSERT INTO salida_campo_cuerpos_agua (salida_campo_id, cuerpo_agua_id)
           VALUES ($1, $2)`,
          [salida.id, cuerpoId]
        );
      }

      await client.query('COMMIT');
      return salida;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async eliminar(id: string): Promise<void> {
    await this.db.query(`DELETE FROM salidas_de_campo WHERE id = $1`, [id]);
  }

  async buscarPorId(id: string): Promise<SalidaDeCampo | null> {
    const res = await this.db.query(
      `SELECT id, descripcion, fecha_inicio, fecha_fin
       FROM salidas_de_campo
       WHERE id = $1`,
      [id]
    );
    if (res.rowCount === 0) return null;

    const tecnicosRes = await this.db.query(
      `SELECT tecnico_id FROM salida_campo_tecnicos WHERE salida_campo_id = $1`,
      [id]
    );
    const cuerposRes = await this.db.query(
      `SELECT cuerpo_agua_id FROM salida_campo_cuerpos_agua WHERE salida_campo_id = $1`,
      [id]
    );

    const row = res.rows[0];
    return {
      id: row.id,
      descripcion: row.descripcion,
      fechaInicio: new Date(row.fecha_inicio),
      fechaFin: new Date(row.fecha_fin),
      tecnicoIds: tecnicosRes.rows.map((r) => r.tecnico_id),
      cuerpoAguaIds: cuerposRes.rows.map((r) => r.cuerpo_agua_id),
    };
  }

  async contarMuestreos(salidaId: string): Promise<number> {
    const res = await this.db.query(
      `SELECT COUNT(*)::int AS total FROM muestreos WHERE salida_campo_id = $1`,
      [salidaId]
    );
    return res.rows[0]?.total ?? 0;
  }

  async listarConFiltros(filtros: {
    departamentoId?: string;
    cuerpoAguaId?: string;
    tecnicoId?: string;
  }): Promise<SalidaDeCampo[]> {
    const condiciones: string[] = [];
    const valores: unknown[] = [];

    if (filtros.cuerpoAguaId) {
      valores.push(filtros.cuerpoAguaId);
      condiciones.push(
        `EXISTS (SELECT 1 FROM salida_campo_cuerpos_agua scca WHERE scca.salida_campo_id = sc.id AND scca.cuerpo_agua_id = $${valores.length})`
      );
    }

    if (filtros.tecnicoId) {
      valores.push(filtros.tecnicoId);
      condiciones.push(
        `EXISTS (SELECT 1 FROM salida_campo_tecnicos sct WHERE sct.salida_campo_id = sc.id AND sct.tecnico_id = $${valores.length})`
      );
    }

    if (filtros.departamentoId) {
      valores.push(filtros.departamentoId);
      condiciones.push(
        `EXISTS (
          SELECT 1
          FROM salida_campo_cuerpos_agua scca
          JOIN cuerpos_de_agua ca ON ca.id = scca.cuerpo_agua_id
          JOIN comunidades c ON c.id = ca.comunidad_id
          JOIN municipios m ON m.id = c.municipio_id
          WHERE scca.salida_campo_id = sc.id AND m.departamento_id = $${valores.length}
        )`
      );
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
    const res = await this.db.query(
      `SELECT sc.id FROM salidas_de_campo sc ${where} ORDER BY sc.fecha_inicio DESC`,
      valores
    );

    const salidas: SalidaDeCampo[] = [];
    for (const row of res.rows) {
      const completa = await this.buscarPorId(row.id);
      if (completa) salidas.push(completa);
    }
    return salidas;
  }
}