import { Pool, PoolClient } from 'pg';
import { CuerpoDeAgua, MedioAdjunto } from '../../domain/entities/modelos';
import { CuerpoDeAguaRepository } from '../../domain/repositories/repositorios';

export class PostgresCuerpoDeAguaRepository implements CuerpoDeAguaRepository {
  constructor(private readonly db: Pool) {}

  private async guardarGaleriaCuerpo(
    client: Pool | PoolClient,
    cuerpoId: string,
    galeria: MedioAdjunto[]
  ): Promise<void> {
    await client.query(`DELETE FROM medios_adjuntos WHERE cuerpo_agua_id = $1`, [cuerpoId]);

    for (const medio of galeria) {
      await client.query(
        `INSERT INTO medios_adjuntos (id, url, tipo, descripcion, cuerpo_agua_id, muestreo_id)
         VALUES ($1, $2, $3, $4, $5, NULL)`,
        [medio.id, medio.url, medio.tipo, medio.descripcion ?? null, cuerpoId]
      );
    }
  }

  async crear(cuerpo: CuerpoDeAgua): Promise<CuerpoDeAgua> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO cuerpos_de_agua
          (id, comunidad_id, nombre, tipo, latitud, longitud, estado_actual, articulo_informativo, publicado)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          cuerpo.id,
          cuerpo.comunidadId,
          cuerpo.nombre,
          cuerpo.tipo,
          cuerpo.latitud,
          cuerpo.longitud,
          cuerpo.estadoActual,
          cuerpo.articuloInformativo ?? null,
          cuerpo.publicado,
        ]
      );

      await this.guardarGaleriaCuerpo(client, cuerpo.id, cuerpo.galeria ?? []);
      await client.query('COMMIT');
      return cuerpo;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async actualizar(cuerpo: CuerpoDeAgua): Promise<CuerpoDeAgua> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `UPDATE cuerpos_de_agua
         SET comunidad_id = $2,
             nombre = $3,
             tipo = $4,
             latitud = $5,
             longitud = $6,
             estado_actual = $7,
             articulo_informativo = $8,
             publicado = $9
         WHERE id = $1`,
        [
          cuerpo.id,
          cuerpo.comunidadId,
          cuerpo.nombre,
          cuerpo.tipo,
          cuerpo.latitud,
          cuerpo.longitud,
          cuerpo.estadoActual,
          cuerpo.articuloInformativo ?? null,
          cuerpo.publicado,
        ]
      );

      await this.guardarGaleriaCuerpo(client, cuerpo.id, cuerpo.galeria ?? []);
      await client.query('COMMIT');
      return cuerpo;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  private async adjuntarGalerias(cuerpos: CuerpoDeAgua[]): Promise<CuerpoDeAgua[]> {
    if (cuerpos.length === 0) return cuerpos;

    const ids = cuerpos.map((c) => c.id);
    const mediosRes = await this.db.query(
      `SELECT id, url, tipo, descripcion, cuerpo_agua_id
       FROM medios_adjuntos
       WHERE cuerpo_agua_id = ANY($1::uuid[])`,
      [ids]
    );

    const porCuerpo = new Map<string, MedioAdjunto[]>();
    for (const row of mediosRes.rows) {
      const lista = porCuerpo.get(row.cuerpo_agua_id) ?? [];
      lista.push({
        id: row.id,
        url: row.url,
        tipo: row.tipo,
        descripcion: row.descripcion ?? undefined,
      });
      porCuerpo.set(row.cuerpo_agua_id, lista);
    }

    return cuerpos.map((c) => ({
      ...c,
      galeria: porCuerpo.get(c.id) ?? [],
    }));
  }

  async buscarPorId(id: string): Promise<CuerpoDeAgua | null> {
    const res = await this.db.query(
      `SELECT id, comunidad_id, nombre, tipo, latitud, longitud,
              estado_actual, articulo_informativo, publicado
       FROM cuerpos_de_agua
       WHERE id = $1`,
      [id]
    );

    if (res.rowCount === 0) return null;
    const row = res.rows[0];
    const cuerpo: CuerpoDeAgua = {
      id: row.id,
      comunidadId: row.comunidad_id,
      nombre: row.nombre,
      tipo: row.tipo,
      latitud: Number(row.latitud),
      longitud: Number(row.longitud),
      estadoActual: row.estado_actual,
      articuloInformativo: row.articulo_informativo ?? undefined,
      publicado: row.publicado,
      galeria: [],
    };

    const [conGaleria] = await this.adjuntarGalerias([cuerpo]);
    return conGaleria;
  }

  async listarPublicos(): Promise<CuerpoDeAgua[]> {
    const res = await this.db.query(
      `SELECT id, comunidad_id, nombre, tipo, latitud, longitud,
              estado_actual, articulo_informativo, publicado
       FROM cuerpos_de_agua
       WHERE publicado = TRUE
       ORDER BY nombre ASC`
    );

    const cuerpos = res.rows.map((row) => ({
      id: row.id,
      comunidadId: row.comunidad_id,
      nombre: row.nombre,
      tipo: row.tipo,
      latitud: Number(row.latitud),
      longitud: Number(row.longitud),
      estadoActual: row.estado_actual,
      articuloInformativo: row.articulo_informativo ?? undefined,
      publicado: row.publicado,
      galeria: [],
    }));

    return this.adjuntarGalerias(cuerpos);
  }

  async listarTodos(): Promise<CuerpoDeAgua[]> {
    const res = await this.db.query(
      `SELECT id, comunidad_id, nombre, tipo, latitud, longitud,
              estado_actual, articulo_informativo, publicado
       FROM cuerpos_de_agua
       ORDER BY nombre ASC`
    );

    const cuerpos = res.rows.map((row) => ({
      id: row.id,
      comunidadId: row.comunidad_id,
      nombre: row.nombre,
      tipo: row.tipo,
      latitud: Number(row.latitud),
      longitud: Number(row.longitud),
      estadoActual: row.estado_actual,
      articuloInformativo: row.articulo_informativo ?? undefined,
      publicado: row.publicado,
      galeria: [],
    }));

    return this.adjuntarGalerias(cuerpos);
  }
}