import { randomBytes, scryptSync } from 'crypto';
import { Pool, PoolClient } from 'pg';
import {
  Comunidad,
  CuerpoDeAgua,
  Departamento,
  MedioAdjunto,
  Muestreo,
  Municipio,
  SalidaDeCampo,
  Usuario,
} from '../../domain/entities/modelos';
import {
  CuerpoDeAguaRepository,
  MuestreoRepository,
  SalidaDeCampoRepository,
  UbicacionRepository,
  UsuarioConCredenciales,
  UsuarioRepository,
} from '../../domain/repositories/repositorios';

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