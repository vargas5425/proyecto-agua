import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  actualizarSalidaCampo,
  eliminarSalidaCampo,
  listarCuerposAguaAdmin,
  listarDepartamentos,
  listarSalidasCampo,
  listarUsuarios,
} from '../../services/adminApi';
import type {
  CuerpoDeAgua,
  Departamento,
  RolUsuario,
  SalidaCampo,
  Usuario,
} from '../../services/adminApi';

interface SalidasCampoListProps {
  rol: RolUsuario;
  tecnicoIdActivo: string;
  recargaKey: number;
  tamanoPagina?: number;
  onAbrirProgramarSalida?: () => void;
  onAbrirLiberarContenido?: () => void;
  onSeleccionarParaMuestreo?: (salida: SalidaCampo) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

function toDatetimeLocal(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

function obtenerEstadoSalida(inicioIso: string, finIso: string): {
  label: string;
  clase: string;
} {
  const ahora = Date.now();
  const inicio = new Date(inicioIso).getTime();
  const fin = new Date(finIso).getTime();

  if (!Number.isNaN(inicio) && !Number.isNaN(fin)) {
    if (ahora >= inicio && ahora <= fin) {
      return { label: 'En Progreso', clase: 'salida-status-progreso' };
    }
    if (ahora > fin) {
      return { label: 'Finalizada', clase: 'salida-status-finalizada' };
    }
  }
  return { label: 'Programada', clase: 'salida-status-programada' };
}

export function SalidasCampoList({
  rol,
  tecnicoIdActivo,
  recargaKey,
  tamanoPagina = 5,
  onAbrirProgramarSalida,
  onSeleccionarParaMuestreo,
  onSuccess,
  onError,
}: SalidasCampoListProps) {
  const [salidas, setSalidas] = useState<SalidaCampo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [paginaActual, setPaginaActual] = useState(1);

  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [cuerposAgua, setCuerposAgua] = useState<CuerpoDeAgua[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  const [filtroDepartamento, setFiltroDepartamento] = useState('');
  const [filtroCuerpo, setFiltroCuerpo] = useState('');
  const [filtroTecnico, setFiltroTecnico] = useState('');

  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [editDescripcion, setEditDescripcion] = useState('');
  const [editInicio, setEditInicio] = useState('');
  const [editFin, setEditFin] = useState('');
  const [editTecnicos, setEditTecnicos] = useState('');
  const [editCuerpos, setEditCuerpos] = useState('');

  const consultarSalidas = useCallback(
    async (filtrosOverride?: {
      departamentoId?: string;
      cuerpoAguaId?: string;
      tecnicoId?: string;
    }) => {
      const usuarioHeaderId =
        rol === 'TECNICO' ? tecnicoIdActivo : '40000000-0000-4000-8000-000000000001';

      const dep = filtrosOverride ? filtrosOverride.departamentoId : filtroDepartamento;
      const cbo = filtrosOverride ? filtrosOverride.cuerpoAguaId : filtroCuerpo;
      const tec = filtrosOverride ? filtrosOverride.tecnicoId : filtroTecnico;

      return listarSalidasCampo(
        rol,
        usuarioHeaderId,
        rol === 'ADMINISTRADOR'
          ? {
              departamentoId: dep,
              cuerpoAguaId: cbo,
              tecnicoId: tec,
            }
          : undefined
      );
    },
    [rol, tecnicoIdActivo, filtroDepartamento, filtroCuerpo, filtroTecnico]
  );

  const refrescarManual = async (filtrosOverride?: {
    departamentoId?: string;
    cuerpoAguaId?: string;
    tecnicoId?: string;
  }) => {
    setCargando(true);
    try {
      const data = await consultarSalidas(filtrosOverride);
      setSalidas(data);
      setPaginaActual(1);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al cargar salidas de campo');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    let cancelado = false;
    const usuarioHeaderId =
      rol === 'TECNICO' ? tecnicoIdActivo : '40000000-0000-4000-8000-000000000001';

    listarSalidasCampo(rol, usuarioHeaderId)
      .then((data) => {
        if (!cancelado) {
          setSalidas(data);
          setPaginaActual(1);
          setCargando(false);
        }
      })
      .catch((err) => {
        if (!cancelado) {
          onError(err instanceof Error ? err.message : 'Error al cargar salidas de campo');
          setCargando(false);
        }
      });

    if (rol === 'ADMINISTRADOR') {
      void Promise.all([
        listarDepartamentos().catch(() => []),
        listarCuerposAguaAdmin().catch(() => []),
        listarUsuarios().catch(() => []),
      ]).then(([deps, cbos, usrs]) => {
        if (!cancelado) {
          setDepartamentos(deps);
          setCuerposAgua(cbos);
          setUsuarios(usrs);
        }
      });
    }

    return () => {
      cancelado = true;
    };
  }, [rol, tecnicoIdActivo, recargaKey, onError]);

  const totalPaginas = Math.max(1, Math.ceil(salidas.length / tamanoPagina));
  const paginaSegura = Math.min(paginaActual, totalPaginas);
  const inicioIdx = (paginaSegura - 1) * tamanoPagina;
  const salidasPaginadas = salidas.slice(inicioIdx, inicioIdx + tamanoPagina);

  const handleFiltrar = (e: FormEvent) => {
    e.preventDefault();
    void refrescarManual();
  };

  const handleLimpiarFiltros = () => {
    setFiltroDepartamento('');
    setFiltroCuerpo('');
    setFiltroTecnico('');
    void refrescarManual({
      departamentoId: '',
      cuerpoAguaId: '',
      tecnicoId: '',
    });
  };

  const iniciarEdicion = (salida: SalidaCampo) => {
    setEditandoId(salida.id);
    setEditDescripcion(salida.descripcion);
    setEditInicio(toDatetimeLocal(salida.fechaInicio));
    setEditFin(toDatetimeLocal(salida.fechaFin));
    setEditTecnicos(salida.tecnicoIds.join(', '));
    setEditCuerpos(salida.cuerpoAguaIds.join(', '));
  };

  const guardarEdicion = async (e: FormEvent) => {
    e.preventDefault();
    if (!editandoId) return;
    try {
      await actualizarSalidaCampo(editandoId, {
        descripcion: editDescripcion,
        fechaInicio: new Date(editInicio).toISOString(),
        fechaFin: new Date(editFin).toISOString(),
        tecnicoIds: editTecnicos
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        cuerpoAguaIds: editCuerpos
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setEditandoId(null);
      onSuccess('Salida de campo actualizada correctamente.');
      await refrescarManual();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'No se pudo actualizar la salida');
    }
  };

  const handleEliminar = async (id: string) => {
    try {
      await eliminarSalidaCampo(id);
      onSuccess('Salida de campo eliminada correctamente.');
      await refrescarManual();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'No se pudo eliminar la salida');
    }
  };

  const formatTecnicos = (ids: string[]) => {
    if (!ids.length) return 'Sin asignar';
    return ids
      .map((id) => {
        const u = usuarios.find((usr) => usr.id === id);
        const corto = id.slice(-4);
        return u ? `${u.nombre} · ID …${corto}` : id;
      })
      .join(', ');
  };

  const formatCuerpos = (ids: string[]) => {
    if (!ids.length) return 'Sin asignar';
    return ids
      .map((id) => {
        const c = cuerposAgua.find((cbo) => cbo.id === id);
        const corto = id.slice(-4);
        return c ? `${c.nombre} · ID …${corto}` : id;
      })
      .join(', ');
  };

  if (rol === 'ADMINISTRADOR') {
    return (
      <div>
        <div className="admin-page-top">
          <div>
            <h2 className="admin-page-title">Salidas de Campo Programadas</h2>
            <p className="admin-page-subtitle">
              Gestiona, filtra y supervisa los muestreos de calidad del agua.
            </p>
          </div>

          <div className="admin-actions-row">
            {onAbrirProgramarSalida && (
              <button
                type="button"
                className="btn-primary"
                onClick={onAbrirProgramarSalida}
              >
                + Programar Salida
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleFiltrar} className="filter-toolbar">
          <div className="filter-control">
            <select
              aria-label="Buscar por Departamento"
              value={filtroDepartamento}
              onChange={(e) => setFiltroDepartamento(e.target.value)}
            >
              <option value="">Buscar por Departamento</option>
              {departamentos.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-control">
            <select
              aria-label="Cuerpo de Agua"
              value={filtroCuerpo}
              onChange={(e) => setFiltroCuerpo(e.target.value)}
            >
              <option value="">Cuerpo de Agua</option>
              {cuerposAgua.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-control">
            <select
              aria-label="Técnico Asignado"
              value={filtroTecnico}
              onChange={(e) => setFiltroTecnico(e.target.value)}
            >
              <option value="">Técnico Asignado</option>
              {usuarios
                .filter((u) => u.rol === 'TECNICO')
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nombre}
                  </option>
                ))}
            </select>
          </div>

          <button type="submit" className="btn-primary" style={{ padding: '8px 14px' }}>
            Aplicar Filtros
          </button>
          <button
            type="button"
            className="btn-secondary-outline"
            style={{ padding: '8px 12px' }}
            onClick={handleLimpiarFiltros}
          >
            Limpiar
          </button>
        </form>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 14,
          }}
        >
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            Lista de Salidas Programadas
          </h3>
          <span className="badge-step">{salidas.length} asignadas</span>
        </div>

        {cargando ? (
          <p style={{ color: '#475569' }}>Cargando salidas de campo...</p>
        ) : salidas.length === 0 ? (
          <div className="card">
            <p style={{ color: '#64748b', margin: 0 }}>
              No se encontraron salidas de campo con los criterios actuales.
            </p>
          </div>
        ) : (
          <>
            <div className="form-stack">
              {salidasPaginadas.map((s) => {
                const estado = obtenerEstadoSalida(s.fechaInicio, s.fechaFin);

                return (
                  <div key={s.id} className="salida-row-card">
                    {editandoId === s.id ? (
                      <form
                        onSubmit={guardarEdicion}
                        className="form-stack"
                        style={{ gridColumn: '1 / -1' }}
                      >
                        <div className="field">
                          <label>Descripción</label>
                          <input
                            value={editDescripcion}
                            onChange={(e) => setEditDescripcion(e.target.value)}
                            required
                          />
                        </div>
                        <div className="form-grid">
                          <div className="field">
                            <label>Inicio</label>
                            <input
                              type="datetime-local"
                              value={editInicio}
                              onChange={(e) => setEditInicio(e.target.value)}
                              required
                            />
                          </div>
                          <div className="field">
                            <label>Fin</label>
                            <input
                              type="datetime-local"
                              value={editFin}
                              onChange={(e) => setEditFin(e.target.value)}
                              required
                            />
                          </div>
                        </div>
                        <div className="form-grid">
                          <div className="field">
                            <label>IDs Técnicos (separados por coma)</label>
                            <input
                              value={editTecnicos}
                              onChange={(e) => setEditTecnicos(e.target.value)}
                              required
                            />
                          </div>
                          <div className="field">
                            <label>IDs Cuerpos de Agua (separados por coma)</label>
                            <input
                              value={editCuerpos}
                              onChange={(e) => setEditCuerpos(e.target.value)}
                              required
                            />
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button type="submit" className="btn-primary">
                            Guardar Cambios
                          </button>
                          <button
                            type="button"
                            className="btn-secondary-outline"
                            onClick={() => setEditandoId(null)}
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div>
                          <span className={`salida-status-badge ${estado.clase}`}>
                            {estado.label}
                          </span>
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: '1.02rem',
                              color: '#0f172a',
                              lineHeight: 1.3,
                            }}
                          >
                            {s.descripcion}
                          </div>
                          <div
                            style={{
                              fontSize: '0.8rem',
                              color: '#64748b',
                              marginTop: 4,
                            }}
                          >
                            #{s.id.slice(0, 8)}
                          </div>
                        </div>

                        <div className="salida-meta-col">
                          <div>
                            <strong style={{ color: '#0f172a' }}>Fecha y Hora:</strong>{' '}
                            {new Date(s.fechaInicio).toLocaleString()} –{' '}
                            {new Date(s.fechaFin).toLocaleString()}
                          </div>
                          <div>
                            <strong style={{ color: '#0f172a' }}>Técnico Asignado:</strong>{' '}
                            {formatTecnicos(s.tecnicoIds)}
                          </div>
                          <div>
                            <strong style={{ color: '#0f172a' }}>Cuerpo de Agua:</strong>{' '}
                            {formatCuerpos(s.cuerpoAguaIds)}
                          </div>
                        </div>

                        <div className="salida-actions-col">
                          <button
                            type="button"
                            className="btn-secondary-outline"
                            style={{ justifyContent: 'center' }}
                            onClick={() => iniciarEdicion(s)}
                          >
                            ✎ Editar
                          </button>
                          <button
                            type="button"
                            className="btn-secondary-outline"
                            style={{
                              justifyContent: 'center',
                              borderColor: '#fecaca',
                              color: '#991b1b',
                            }}
                            onClick={() => void handleEliminar(s.id)}
                          >
                            🗑 Eliminar
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {totalPaginas > 1 && (
              <div className="pagination-bar" aria-label="Paginación de salidas">
                <span style={{ fontSize: '0.88rem', color: '#475569' }}>
                  Mostrando {inicioIdx + 1}–{Math.min(inicioIdx + tamanoPagina, salidas.length)} de{' '}
                  {salidas.length} · Página {paginaSegura} de {totalPaginas}
                </span>
                <div className="pagination-controls">
                  <button
                    type="button"
                    className="btn-secondary-outline"
                    disabled={paginaSegura <= 1}
                    onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    className="btn-secondary-outline"
                    disabled={paginaSegura >= totalPaginas}
                    onClick={() => setPaginaActual((p) => Math.min(totalPaginas, p + 1))}
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
          Mis Salidas Asignadas ({tecnicoIdActivo})
        </h2>
        <span className="badge-step">{salidas.length} asignadas</span>
      </div>

      {cargando ? (
        <p style={{ color: '#475569' }}>Cargando salidas de campo...</p>
      ) : salidas.length === 0 ? (
        <p style={{ color: '#64748b', margin: 0 }}>
          No tienes salidas de campo asignadas actualmente.
        </p>
      ) : (
        <>
          <div className="form-stack">
            {salidasPaginadas.map((s) => (
              <div key={s.id} className="meta-box" style={{ marginTop: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div>
                    <strong style={{ color: '#0f172a', fontSize: '0.96rem' }}>
                      {s.descripcion}
                    </strong>
                    <div>
                      <strong>ID:</strong> {s.id}
                    </div>
                    <div>
                      <strong>Fechas:</strong> {new Date(s.fechaInicio).toLocaleString()} →{' '}
                      {new Date(s.fechaFin).toLocaleString()}
                    </div>
                    <div>
                      <strong>Técnicos:</strong> {s.tecnicoIds.join(', ') || 'Sin asignar'} ·{' '}
                      <strong>Cuerpos:</strong> {s.cuerpoAguaIds.join(', ') || 'Sin asignar'}
                    </div>
                  </div>

                  {onSeleccionarParaMuestreo && (
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => onSeleccionarParaMuestreo(s)}
                    >
                      Usar en Muestreo
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {totalPaginas > 1 && (
            <div className="pagination-bar" aria-label="Paginación de salidas">
              <span style={{ fontSize: '0.88rem', color: '#475569' }}>
                Mostrando {inicioIdx + 1}–{Math.min(inicioIdx + tamanoPagina, salidas.length)} de{' '}
                {salidas.length} · Página {paginaSegura} de {totalPaginas}
              </span>
              <div className="pagination-controls">
                <button
                  type="button"
                  className="btn-secondary-outline"
                  disabled={paginaSegura <= 1}
                  onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                >
                  Anterior
                </button>
                <button
                  type="button"
                  className="btn-secondary-outline"
                  disabled={paginaSegura >= totalPaginas}
                  onClick={() => setPaginaActual((p) => Math.min(totalPaginas, p + 1))}
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}