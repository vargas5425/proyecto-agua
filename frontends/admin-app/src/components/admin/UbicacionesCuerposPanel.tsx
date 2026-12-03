import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  actualizarComunidad,
  actualizarCuerpoAgua,
  actualizarDepartamento,
  actualizarMunicipio,
  crearComunidad,
  crearCuerpoAgua,
  crearDepartamento,
  crearMunicipio,
  listarComunidades,
  listarCuerposAguaAdmin,
  listarDepartamentos,
  listarMunicipios,
  subirArchivosMultimedia,
} from '../../services/adminApi';
import type {
  Comunidad,
  CuerpoDeAgua,
  Departamento,
  MedioAdjunto,
  Municipio,
  TipoCuerpoAgua,
} from '../../services/adminApi';

interface UbicacionesCuerposPanelProps {
  onSeleccionarCuerpoAgua: (cuerpoId: string) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function UbicacionesCuerposPanel({
  onSeleccionarCuerpoAgua,
  onSuccess,
  onError,
}: UbicacionesCuerposPanelProps) {
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [comunidades, setComunidades] = useState<Comunidad[]>([]);
  const [cuerpos, setCuerpos] = useState<CuerpoDeAgua[]>([]);

  // Departamento
  const [depNombre, setDepNombre] = useState('');
  const [editDepId, setEditDepId] = useState<string | null>(null);
  const [editDepNombre, setEditDepNombre] = useState('');

  // Municipio
  const [munDepId, setMunDepId] = useState('');
  const [munNombre, setMunNombre] = useState('');
  const [editMunId, setEditMunId] = useState<string | null>(null);
  const [editMunDepId, setEditMunDepId] = useState('');
  const [editMunNombre, setEditMunNombre] = useState('');

  // Comunidad
  const [comMunId, setComMunId] = useState('');
  const [comNombre, setComNombre] = useState('');
  const [editComId, setEditComId] = useState<string | null>(null);
  const [editComMunId, setEditComMunId] = useState('');
  const [editComNombre, setEditComNombre] = useState('');

  // Cuerpo de agua
  const [editCuerpoId, setEditCuerpoId] = useState<string | null>(null);
  const [cuerpoComId, setCuerpoComId] = useState('');
  const [cuerpoNombre, setCuerpoNombre] = useState('');
  const [cuerpoTipo, setCuerpoTipo] = useState<TipoCuerpoAgua>('RIO');
  const [cuerpoLat, setCuerpoLat] = useState('-17.7833');
  const [cuerpoLng, setCuerpoLng] = useState('-63.1821');
  const [cuerpoDescMedia, setCuerpoDescMedia] = useState('Vista del cuerpo de agua');
  const [cuerpoArchivos, setCuerpoArchivos] = useState<FileList | null>(null);
  const [cuerpoGaleriaActual, setCuerpoGaleriaActual] = useState<MedioAdjunto[]>([]);
  const [guardandoCuerpo, setGuardandoCuerpo] = useState(false);

  const cargarTodo = useCallback(async () => {
    try {
      const [deps, muns, coms, cbos] = await Promise.all([
        listarDepartamentos(),
        listarMunicipios(),
        listarComunidades(),
        listarCuerposAguaAdmin(),
      ]);
      setDepartamentos(deps);
      setMunicipios(muns);
      setComunidades(coms);
      setCuerpos(cbos);

      setMunDepId((prev) => prev || deps[0]?.id || '');
      setComMunId((prev) => prev || muns[0]?.id || '');
      setCuerpoComId((prev) => prev || coms[0]?.id || '');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al cargar localidades y cuerpos de agua');
    }
  }, [onError]);

  useEffect(() => {
    let cancelado = false;
    Promise.all([
      listarDepartamentos(),
      listarMunicipios(),
      listarComunidades(),
      listarCuerposAguaAdmin(),
    ])
      .then(([deps, muns, coms, cbos]) => {
        if (cancelado) return;
        setDepartamentos(deps);
        setMunicipios(muns);
        setComunidades(coms);
        setCuerpos(cbos);
        setMunDepId((prev) => prev || deps[0]?.id || '');
        setComMunId((prev) => prev || muns[0]?.id || '');
        setCuerpoComId((prev) => prev || coms[0]?.id || '');
      })
      .catch((err) => {
        if (!cancelado) {
          onError(err instanceof Error ? err.message : 'Error al cargar localidades');
        }
      });

    return () => {
      cancelado = true;
    };
  }, [onError]);

  // Handlers Departamento
  const handleCrearDepartamento = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await crearDepartamento(depNombre);
      setDepNombre('');
      onSuccess('Departamento creado correctamente.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al crear departamento');
    }
  };

  const handleGuardarDepartamento = async (e: FormEvent) => {
    e.preventDefault();
    if (!editDepId) return;
    try {
      await actualizarDepartamento(editDepId, editDepNombre);
      setEditDepId(null);
      onSuccess('Departamento actualizado.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al actualizar departamento');
    }
  };

  // Handlers Municipio
  const handleCrearMunicipio = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await crearMunicipio(munDepId, munNombre);
      setMunNombre('');
      onSuccess('Municipio creado correctamente.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al crear municipio');
    }
  };

  const handleGuardarMunicipio = async (e: FormEvent) => {
    e.preventDefault();
    if (!editMunId) return;
    try {
      await actualizarMunicipio(editMunId, editMunDepId, editMunNombre);
      setEditMunId(null);
      onSuccess('Municipio actualizado.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al actualizar municipio');
    }
  };

  // Handlers Comunidad
  const handleCrearComunidad = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await crearComunidad(comMunId, comNombre);
      setComNombre('');
      onSuccess('Comunidad creada correctamente.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al crear comunidad');
    }
  };

  const handleGuardarComunidad = async (e: FormEvent) => {
    e.preventDefault();
    if (!editComId) return;
    try {
      await actualizarComunidad(editComId, editComMunId, editComNombre);
      setEditComId(null);
      onSuccess('Comunidad actualizada.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al actualizar comunidad');
    }
  };

  // Handlers Cuerpo de agua
  const limpiarFormCuerpo = () => {
    setEditCuerpoId(null);
    setCuerpoNombre('');
    setCuerpoTipo('RIO');
    setCuerpoLat('-17.7833');
    setCuerpoLng('-63.1821');
    setCuerpoArchivos(null);
    setCuerpoGaleriaActual([]);
  };

  const iniciarEdicionCuerpo = (cuerpo: CuerpoDeAgua) => {
    setEditCuerpoId(cuerpo.id);
    setCuerpoComId(cuerpo.comunidadId);
    setCuerpoNombre(cuerpo.nombre);
    setCuerpoTipo(cuerpo.tipo);
    setCuerpoLat(String(cuerpo.latitud));
    setCuerpoLng(String(cuerpo.longitud));
    setCuerpoGaleriaActual(cuerpo.galeria ?? []);
    setCuerpoArchivos(null);
  };

  const handleSubmitCuerpo = async (e: FormEvent) => {
    e.preventDefault();
    setGuardandoCuerpo(true);
    try {
      let nuevosMedios: MedioAdjunto[] = [];
      if (cuerpoArchivos && cuerpoArchivos.length > 0) {
        const subidos = await subirArchivosMultimedia(cuerpoArchivos);
        nuevosMedios = subidos.map((a) => ({
          id: a.id,
          url: a.url,
          tipo: a.tipo,
          descripcion: cuerpoDescMedia.trim() || a.nombreOriginal,
        }));
      }

      const galeriaFinal = [...cuerpoGaleriaActual, ...nuevosMedios];
      const payload = {
        comunidadId: cuerpoComId,
        nombre: cuerpoNombre,
        tipo: cuerpoTipo,
        latitud: Number(cuerpoLat),
        longitud: Number(cuerpoLng),
        galeria: galeriaFinal,
      };

      if (editCuerpoId) {
        const actualizado = await actualizarCuerpoAgua(editCuerpoId, payload);
        onSeleccionarCuerpoAgua(actualizado.id);
        onSuccess(`Cuerpo de agua "${actualizado.nombre}" actualizado.`);
      } else {
        const creado = await crearCuerpoAgua(payload);
        onSeleccionarCuerpoAgua(creado.id);
        onSuccess(`Cuerpo de agua "${creado.nombre}" creado (ID: ${creado.id}).`);
      }

      limpiarFormCuerpo();
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al guardar cuerpo de agua');
    } finally {
      setGuardandoCuerpo(false);
    }
  };

  const nombreDepPorId = (id: string) =>
    departamentos.find((d) => d.id === id)?.nombre ?? id;
  const nombreMunPorId = (id: string) =>
    municipios.find((m) => m.id === id)?.nombre ?? id;
  const nombreComPorId = (id: string) =>
    comunidades.find((c) => c.id === id)?.nombre ?? id;

  return (
    <section className="card" style={{ marginTop: 20 }}>
      <div className="card-header">
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
          Localidades y Cuerpos de Agua
        </h2>
        <span className="badge-step">Catálogo · Admin</span>
      </div>

      {/* 1. Departamentos, Municipios y Comunidades */}
      <div className="grid-two" style={{ marginBottom: 20 }}>
        <div className="meta-box" style={{ marginTop: 0 }}>
          <strong style={{ color: '#0f172a' }}>Departamentos ({departamentos.length})</strong>
          <form onSubmit={handleCrearDepartamento} className="form-stack" style={{ marginTop: 8 }}>
            <div className="field">
              <label htmlFor="dep-nombre">Nuevo departamento</label>
              <input
                id="dep-nombre"
                value={depNombre}
                onChange={(e) => setDepNombre(e.target.value)}
                placeholder="Ej. Beni"
                required
              />
            </div>
            <button type="submit" className="btn-primary">Agregar Departamento</button>
          </form>

          <div className="form-stack" style={{ marginTop: 12 }}>
            {departamentos.map((d) => (
              <div key={d.id}>
                {editDepId === d.id ? (
                  <form onSubmit={handleGuardarDepartamento} style={{ display: 'flex', gap: 6 }}>
                    <input
                      value={editDepNombre}
                      onChange={(e) => setEditDepNombre(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn-primary">OK</button>
                    <button type="button" className="role-btn" onClick={() => setEditDepId(null)}>
                      X
                    </button>
                  </form>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span>
                      <strong>{d.nombre}</strong> <small>({d.id})</small>
                    </span>
                    <button
                      type="button"
                      className="role-btn"
                      onClick={() => {
                        setEditDepId(d.id);
                        setEditDepNombre(d.nombre);
                      }}
                    >
                      Editar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="meta-box" style={{ marginTop: 0 }}>
          <strong style={{ color: '#0f172a' }}>Municipios ({municipios.length})</strong>
          <form onSubmit={handleCrearMunicipio} className="form-stack" style={{ marginTop: 8 }}>
            <div className="field">
              <label htmlFor="mun-dep">Departamento</label>
              <select
                id="mun-dep"
                value={munDepId}
                onChange={(e) => setMunDepId(e.target.value)}
                required
              >
                <option value="">Selecciona departamento</option>
                {departamentos.map((d) => (
                  <option key={d.id} value={d.id}>{d.nombre}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="mun-nombre">Nuevo municipio</label>
              <input
                id="mun-nombre"
                value={munNombre}
                onChange={(e) => setMunNombre(e.target.value)}
                placeholder="Ej. Warnes"
                required
              />
            </div>
            <button type="submit" className="btn-primary">Agregar Municipio</button>
          </form>

          <div className="form-stack" style={{ marginTop: 12 }}>
            {municipios.map((m) => (
              <div key={m.id}>
                {editMunId === m.id ? (
                  <form onSubmit={handleGuardarMunicipio} className="form-stack">
                    <select
                      value={editMunDepId}
                      onChange={(e) => setEditMunDepId(e.target.value)}
                      required
                    >
                      {departamentos.map((d) => (
                        <option key={d.id} value={d.id}>{d.nombre}</option>
                      ))}
                    </select>
                    <input
                      value={editMunNombre}
                      onChange={(e) => setEditMunNombre(e.target.value)}
                      required
                    />
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="submit" className="btn-primary">Guardar</button>
                      <button type="button" className="role-btn" onClick={() => setEditMunId(null)}>
                        Cancelar
                      </button>
                    </div>
                  </form>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span>
                      <strong>{m.nombre}</strong> · {nombreDepPorId(m.departamentoId)}{' '}
                      <small>({m.id})</small>
                    </span>
                    <button
                      type="button"
                      className="role-btn"
                      onClick={() => {
                        setEditMunId(m.id);
                        setEditMunDepId(m.departamentoId);
                        setEditMunNombre(m.nombre);
                      }}
                    >
                      Editar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="meta-box" style={{ marginTop: 0, marginBottom: 20 }}>
        <strong style={{ color: '#0f172a' }}>Comunidades ({comunidades.length})</strong>
        <form onSubmit={handleCrearComunidad} className="form-grid" style={{ marginTop: 8 }}>
          <div className="field">
            <label htmlFor="com-mun">Municipio</label>
            <select
              id="com-mun"
              value={comMunId}
              onChange={(e) => setComMunId(e.target.value)}
              required
            >
              <option value="">Selecciona municipio</option>
              {municipios.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} ({nombreDepPorId(m.departamentoId)})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="com-nombre">Nueva comunidad</label>
            <input
              id="com-nombre"
              value={comNombre}
              onChange={(e) => setComNombre(e.target.value)}
              placeholder="Ej. Comunidad La Bélgica"
              required
            />
          </div>
          <div className="field" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn-primary">Agregar Comunidad</button>
          </div>
        </form>

        <div className="form-stack" style={{ marginTop: 12 }}>
          {comunidades.map((c) => (
            <div key={c.id}>
              {editComId === c.id ? (
                <form onSubmit={handleGuardarComunidad} className="form-grid">
                  <select
                    value={editComMunId}
                    onChange={(e) => setEditComMunId(e.target.value)}
                    required
                  >
                    {municipios.map((m) => (
                      <option key={m.id} value={m.id}>{m.nombre}</option>
                    ))}
                  </select>
                  <input
                    value={editComNombre}
                    onChange={(e) => setEditComNombre(e.target.value)}
                    required
                  />
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="submit" className="btn-primary">Guardar</button>
                    <button type="button" className="role-btn" onClick={() => setEditComId(null)}>
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span>
                    <strong>{c.nombre}</strong> · Mun: {nombreMunPorId(c.municipioId)}{' '}
                    <small>({c.id})</small>
                  </span>
                  <button
                    type="button"
                    className="role-btn"
                    onClick={() => {
                      setEditComId(c.id);
                      setEditComMunId(c.municipioId);
                      setEditComNombre(c.nombre);
                    }}
                  >
                    Editar
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 2. Crear o Editar Cuerpo de Agua */}
      <form onSubmit={handleSubmitCuerpo} className="meta-box" style={{ marginTop: 0 }}>
        <strong style={{ color: '#0f172a', fontSize: '1rem' }}>
          {editCuerpoId ? `Editando Cuerpo de Agua (${editCuerpoId})` : 'Registrar Nuevo Cuerpo de Agua'}
        </strong>

        <div className="form-grid" style={{ marginTop: 10 }}>
          <div className="field">
            <label htmlFor="cbo-nombre">Nombre</label>
            <input
              id="cbo-nombre"
              value={cuerpoNombre}
              onChange={(e) => setCuerpoNombre(e.target.value)}
              placeholder="Ej. Laguna Concepción"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="cbo-tipo">Tipo</label>
            <select
              id="cbo-tipo"
              value={cuerpoTipo}
              onChange={(e) => setCuerpoTipo(e.target.value as TipoCuerpoAgua)}
            >
              <option value="RIO">RIO</option>
              <option value="ARROYO">ARROYO</option>
              <option value="LAGO">LAGO</option>
              <option value="HUMEDAL">HUMEDAL</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="cbo-com">Comunidad</label>
            <select
              id="cbo-com"
              value={cuerpoComId}
              onChange={(e) => setCuerpoComId(e.target.value)}
              required
            >
              <option value="">Selecciona comunidad</option>
              {comunidades.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} ({nombreMunPorId(c.municipioId)})
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="cbo-lat">Latitud</label>
            <input
              id="cbo-lat"
              type="number"
              step="any"
              value={cuerpoLat}
              onChange={(e) => setCuerpoLat(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="cbo-lng">Longitud</label>
            <input
              id="cbo-lng"
              type="number"
              step="any"
              value={cuerpoLng}
              onChange={(e) => setCuerpoLng(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="cbo-desc-media">Descripción de galería</label>
            <input
              id="cbo-desc-media"
              value={cuerpoDescMedia}
              onChange={(e) => setCuerpoDescMedia(e.target.value)}
            />
          </div>

          <div className="field field-full">
            <label htmlFor="cbo-archivos">Galería (imágenes o videos)</label>
            <input
              id="cbo-archivos"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
              onChange={(e) => setCuerpoArchivos(e.target.files)}
            />
          </div>
        </div>

        {cuerpoGaleriaActual.length > 0 && (
          <div style={{ marginTop: 10 }}>
            <strong>Medios actuales en galería ({cuerpoGaleriaActual.length}):</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              {cuerpoGaleriaActual.map((m) => (
                <span key={m.id} className="badge-step">
                  {m.tipo}: {m.descripcion || m.url}{' '}
                  <button
                    type="button"
                    onClick={() =>
                      setCuerpoGaleriaActual((prev) => prev.filter((x) => x.id !== m.id))
                    }
                    style={{ marginLeft: 4, cursor: 'pointer' }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <button type="submit" className="btn-primary" disabled={guardandoCuerpo}>
            {guardandoCuerpo
              ? 'Guardando...'
              : editCuerpoId
                ? 'Actualizar Cuerpo de Agua'
                : 'Guardar Cuerpo de Agua'}
          </button>
          {editCuerpoId && (
            <button type="button" className="role-btn" onClick={limpiarFormCuerpo}>
              Cancelar edición
            </button>
          )}
        </div>
      </form>

      {/* 3. Listado de cuerpos de agua */}
      <div className="form-stack" style={{ marginTop: 16 }}>
        {cuerpos.map((cbo) => (
          <div key={cbo.id} className="meta-box" style={{ marginTop: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <strong style={{ color: '#0f172a' }}>
                  {cbo.nombre} ({cbo.tipo})
                </strong>
                <div>
                  <strong>ID:</strong> {cbo.id} · <strong>Estado:</strong> {cbo.estadoActual} ·{' '}
                  <strong>Publicado:</strong> {cbo.publicado ? 'Sí' : 'No'}
                </div>
                <div>
                  <strong>Comunidad:</strong> {nombreComPorId(cbo.comunidadId)} ·{' '}
                  <strong>Coords:</strong> {cbo.latitud}, {cbo.longitud} ·{' '}
                  <strong>Galería:</strong> {cbo.galeria?.length ?? 0} archivo(s)
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  className="role-btn"
                  style={{ border: '1px solid #cbd5e1' }}
                  onClick={() => onSeleccionarCuerpoAgua(cbo.id)}
                >
                  Usar ID
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => iniciarEdicionCuerpo(cbo)}
                >
                  Editar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}