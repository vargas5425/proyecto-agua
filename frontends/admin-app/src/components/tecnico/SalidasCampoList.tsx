import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  actualizarSalidaCampo,
  eliminarSalidaCampo,
  listarSalidasCampo,
} from '../../services/adminApi';
import type { RolUsuario, SalidaCampo } from '../../services/adminApi';

interface SalidasCampoListProps {
  rol: RolUsuario;
  tecnicoIdActivo: string;
  recargaKey: number;
  tamanoPagina?: number;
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

export function SalidasCampoList({
  rol,
  tecnicoIdActivo,
  recargaKey,
  tamanoPagina = 5,
  onSeleccionarParaMuestreo,
  onSuccess,
  onError,
}: SalidasCampoListProps) {
  const [salidas, setSalidas] = useState<SalidaCampo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [paginaActual, setPaginaActual] = useState(1);

  const [filtroDepartamento, setFiltroDepartamento] = useState('');
  const [filtroCuerpo, setFiltroCuerpo] = useState('');
  const [filtroTecnico, setFiltroTecnico] = useState('');

  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [editDescripcion, setEditDescripcion] = useState('');
  const [editInicio, setEditInicio] = useState('');
  const [editFin, setEditFin] = useState('');
  const [editTecnicos, setEditTecnicos] = useState('');
  const [editCuerpos, setEditCuerpos] = useState('');

  const consultarSalidas = useCallback(async () => {
    const usuarioHeaderId =
      rol === 'TECNICO' ? tecnicoIdActivo : '40000000-0000-4000-8000-000000000001';

    return listarSalidasCampo(
      rol,
      usuarioHeaderId,
      rol === 'ADMINISTRADOR'
        ? {
            departamentoId: filtroDepartamento,
            cuerpoAguaId: filtroCuerpo,
            tecnicoId: filtroTecnico,
          }
        : undefined
    );
  }, [rol, tecnicoIdActivo, filtroDepartamento, filtroCuerpo, filtroTecnico]);

  const refrescarManual = async () => {
    setCargando(true);
    try {
      const data = await consultarSalidas();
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

  return (
    <section className="card">
      <div className="card-header">
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
          {rol === 'ADMINISTRADOR'
            ? 'Salidas de Campo Programadas'
            : `Mis Salidas Asignadas (${tecnicoIdActivo})`}
        </h2>
        <span className="badge-step">{salidas.length} asignadas</span>
      </div>

      {rol === 'ADMINISTRADOR' && (
        <form onSubmit={handleFiltrar} className="form-grid" style={{ marginBottom: 16 }}>
          <div className="field">
            <label htmlFor="f-dep">Filtrar por ID Departamento</label>
            <input
              id="f-dep"
              value={filtroDepartamento}
              onChange={(e) => setFiltroDepartamento(e.target.value)}
              placeholder="Ej. 10000000-0000-4000-8000-000000000001"
            />
          </div>
          <div className="field">
            <label htmlFor="f-cuerpo">Filtrar por ID Cuerpo de Agua</label>
            <input
              id="f-cuerpo"
              value={filtroCuerpo}
              onChange={(e) => setFiltroCuerpo(e.target.value)}
              placeholder="Ej. 50000000-0000-4000-8000-000000000001"
            />
          </div>
          <div className="field">
            <label htmlFor="f-tec">Filtrar por ID Técnico</label>
            <input
              id="f-tec"
              value={filtroTecnico}
              onChange={(e) => setFiltroTecnico(e.target.value)}
              placeholder="Ej. 40000000-0000-4000-8000-000000000002"
            />
          </div>
          <div className="field" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn-primary">
              Aplicar Filtros
            </button>
          </div>
        </form>
      )}

      {cargando ? (
        <p style={{ color: '#475569' }}>Cargando salidas de campo...</p>
      ) : salidas.length === 0 ? (
        <p style={{ color: '#64748b', margin: 0 }}>
          {rol === 'TECNICO'
            ? 'No tienes salidas de campo asignadas actualmente.'
            : 'No se encontraron salidas de campo con los criterios actuales.'}
        </p>
      ) : (
        <>
          <div className="form-stack">
            {salidasPaginadas.map((s) => (
              <div key={s.id} className="meta-box" style={{ marginTop: 0 }}>
                {editandoId === s.id ? (
                  <form onSubmit={guardarEdicion} className="form-stack">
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
                        className="role-btn"
                        onClick={() => setEditandoId(null)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                ) : (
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

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {rol === 'TECNICO' && onSeleccionarParaMuestreo && (
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => onSeleccionarParaMuestreo(s)}
                        >
                          Usar en Muestreo
                        </button>
                      )}

                      {rol === 'ADMINISTRADOR' && (
                        <>
                          <button
                            type="button"
                            className="role-btn"
                            style={{ border: '1px solid #cbd5e1' }}
                            onClick={() => iniciarEdicion(s)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="role-btn"
                            style={{
                              border: '1px solid #fca5a5',
                              color: '#991b1b',
                              background: '#fee2e2',
                            }}
                            onClick={() => void handleEliminar(s.id)}
                          >
                            Eliminar
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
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
                  className="role-btn"
                  style={{ border: '1px solid #cbd5e1' }}
                  disabled={paginaSegura <= 1}
                  onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                >
                  Anterior
                </button>
                <button
                  type="button"
                  className="role-btn"
                  style={{ border: '1px solid #cbd5e1' }}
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