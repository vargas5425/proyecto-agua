import { Pool } from 'pg';
import { MedioAdjunto, Muestreo } from '../../domain/entities/modelos';
import { MuestreoRepository } from '../../domain/repositories/repositorios';

export class PostgresMuestreoRepository implements MuestreoRepository {
  constructor(private readonly db: Pool) {}

  async crear(muestreo: Muestreo): Promise<Muestreo> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO muestreos (
          id, salida_campo_id, cuerpo_agua_id, tecnico_id, fecha_muestreo,
          turbidez_ntu, ancho_metros, profundidad_media_metros, velocidad_media_m_s,
          caudal_m3_s, ph, oxigeno_disuelto_mg_l, temperatura_celsius, publicado
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
        [
          muestreo.id,
          muestreo.salidaCampoId,
          muestreo.cuerpoAguaId,
          muestreo.tecnicoId,
          muestreo.fechaMuestreo,
          muestreo.turbidezNtu,
          muestreo.anchoMetros,
          muestreo.profundidadMediaMetros,
          muestreo.velocidadMediaMetrosPorSegundo,
          muestreo.caudalM3PorSegundo,
          muestreo.ph,
          muestreo.oxigenoDisueltoMgL,
          muestreo.temperaturaCelsius,
          muestreo.publicado,
        ]
      );

      for (const medio of muestreo.galeria) {
        await client.query(
          `INSERT INTO medios_adjuntos (id, url, tipo, descripcion, muestreo_id)
           VALUES ($1, $2, $3, $4, $5)`,
          [medio.id, medio.url, medio.tipo, medio.descripcion ?? null, muestreo.id]
        );
      }

      await client.query('COMMIT');
      return muestreo;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async marcarPublicado(muestreoId: string, publicado: boolean): Promise<void> {
    await this.db.query(`UPDATE muestreos SET publicado = $2 WHERE id = $1`, [
      muestreoId,
      publicado,
    ]);
  }

  private async adjuntarGalerias(muestreos: Muestreo[]): Promise<Muestreo[]> {
    if (muestreos.length === 0) return muestreos;

    const ids = muestreos.map((m) => m.id);
    const mediosRes = await this.db.query(
      `SELECT id, url, tipo, descripcion, muestreo_id
       FROM medios_adjuntos
       WHERE muestreo_id = ANY($1::uuid[])`,
      [ids]
    );

    const porMuestreo = new Map<string, MedioAdjunto[]>();
    for (const row of mediosRes.rows) {
      const lista = porMuestreo.get(row.muestreo_id) ?? [];
      lista.push({
        id: row.id,
        url: row.url,
        tipo: row.tipo,
        descripcion: row.descripcion ?? undefined,
      });
      porMuestreo.set(row.muestreo_id, lista);
    }

    return muestreos.map((m) => ({
      ...m,
      galeria: porMuestreo.get(m.id) ?? [],
    }));
  }

  async listarPorCuerpoAgua(
    cuerpoAguaId: string,
    soloPublicados: boolean
  ): Promise<Muestreo[]> {
    const res = await this.db.query(
      `SELECT * FROM muestreos
       WHERE cuerpo_agua_id = $1 ${soloPublicados ? 'AND publicado = TRUE' : ''}
       ORDER BY fecha_muestreo DESC`,
      [cuerpoAguaId]
    );
    return this.adjuntarGalerias(res.rows.map((r) => this.mapearFila(r)));
  }

  async listarPorComunidad(comunidadId: string): Promise<Muestreo[]> {
    const res = await this.db.query(
      `SELECT m.*
       FROM muestreos m
       JOIN cuerpos_de_agua ca ON ca.id = m.cuerpo_agua_id
       WHERE ca.comunidad_id = $1
       ORDER BY m.fecha_muestreo DESC`,
      [comunidadId]
    );
    return this.adjuntarGalerias(res.rows.map((r) => this.mapearFila(r)));
  }

  private mapearFila(row: Record<string, unknown>): Muestreo {
    return {
      id: String(row.id),
      salidaCampoId: String(row.salida_campo_id),
      cuerpoAguaId: String(row.cuerpo_agua_id),
      tecnicoId: String(row.tecnico_id),
      fechaMuestreo: new Date(String(row.fecha_muestreo)),
      turbidezNtu: Number(row.turbidez_ntu),
      anchoMetros: Number(row.ancho_metros),
      profundidadMediaMetros: Number(row.profundidad_media_metros),
      velocidadMediaMetrosPorSegundo: Number(row.velocidad_media_m_s),
      caudalM3PorSegundo: Number(row.caudal_m3_s),
      ph: Number(row.ph),
      oxigenoDisueltoMgL: Number(row.oxigeno_disuelto_mg_l),
      temperaturaCelsius: Number(row.temperatura_celsius),
      publicado: Boolean(row.publicado),
      galeria: [],
    };
  }
}