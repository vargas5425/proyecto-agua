import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  liberarContenidoPublico,
  listarMuestreosPorCuerpoAgua,
} from '../../services/adminApi';
import type { EstadoCalidadAgua, MuestreoResumen } from '../../services/adminApi';
import { useEffect } from 'react';

interface LiberarPublicacionFormProps {
  cuerpoAguaId: string;
  muestreoId: string;
  onCuerpoAguaIdChange: (id: string) => void;
  onMuestreoIdChange: (id: string) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function LiberarPublicacionForm({
  cuerpoAguaId,
  muestreoId,
  onCuerpoAguaIdChange,
  onMuestreoIdChange,
  onSuccess,
  onError,
}: LiberarPublicacionFormProps) {
  const [estadoActual, setEstadoActual] = useState<EstadoCalidadAgua>('ACEPTABLE');
  const [articuloInformativo, setArticuloInformativo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [muestreosCargados, setMuestreosCargados] = useState<{
    cuerpoId: string;
    items: MuestreoResumen[];
  }>({ cuerpoId: '', items: [] });
  const [cargandoParaId, setCargandoParaId] = useState<string | null>(null);

  const idLimpio = cuerpoAguaId.trim();
  const muestreos =
    idLimpio && muestreosCargados.cuerpoId === idLimpio ? muestreosCargados.items : [];
  const cargandoMuestreos = Boolean(idLimpio && cargandoParaId === idLimpio);

  useEffect(() => {
    if (!idLimpio) {
      return;
    }

    let cancelado = false;

    const cargar = async () => {
      await Promise.resolve();
      if (cancelado) return;
      setCargandoParaId(idLimpio);

      try {
        const lista = await listarMuestreosPorCuerpoAgua(idLimpio);
        if (!cancelado) {
          setMuestreosCargados({ cuerpoId: idLimpio, items: lista });
        }
      } catch {
        if (!cancelado) {
          setMuestreosCargados({ cuerpoId: idLimpio, items: [] });
        }
      } finally {
        if (!cancelado) {
          setCargandoParaId((actual) => (actual === idLimpio ? null : actual));
        }
      }
    };

    void cargar();

    return () => {
      cancelado = true;
    };
  }, [idLimpio]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    try {
      await liberarContenidoPublico({
        cuerpoAguaId: idLimpio,
        muestreoId: muestreoId.trim() || undefined,
        estadoActual,
        articuloInformativo: articuloInformativo.trim() || undefined,
      });
      onSuccess('Contenido liberado correctamente hacia el portal público.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al liberar contenido público');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <div className="card-header">
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Liberar Contenido al Público</h2>
        <span className="badge-step">Paso 3 · Admin</span>
      </div>

      <div className="form-stack">
        <div className="field">
          <label htmlFor="lib-cuerpo">ID Cuerpo de Agua</label>
          <input
            id="lib-cuerpo"
            value={cuerpoAguaId}
            onChange={(e) => onCuerpoAguaIdChange(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="lib-muestreo-select">
            Seleccionar muestreo registrado{' '}
            {cargandoMuestreos ? '(cargando...)' : `(${muestreos.length})`}
          </label>
          <select
            id="lib-muestreo-select"
            value={muestreos.some((m) => m.id === muestreoId) ? muestreoId : ''}
            onChange={(e) => onMuestreoIdChange(e.target.value)}
            disabled={cargandoMuestreos || muestreos.length === 0}
          >
            <option value="">
              {muestreos.length === 0
                ? 'Sin muestreos encontrados para este cuerpo de agua'
                : 'Elige un muestreo para completar el UUID'}
            </option>
            {muestreos.map((m) => (
              <option key={m.id} value={m.id}>
                {new Date(m.fechaMuestreo).toLocaleString()} · Turbidez {m.turbidezNtu} NTU ·{' '}
                {m.publicado ? 'Publicado' : 'Pendiente'} ({m.id.slice(0, 8)}...)
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="lib-muestreo">ID Muestreo a publicar (recomendado)</label>
          <input
            id="lib-muestreo"
            value={muestreoId}
            onChange={(e) => onMuestreoIdChange(e.target.value)}
            placeholder="UUID del muestreo registrado"
          />
        </div>

        <div className="field">
          <label htmlFor="lib-estado">Estado de calidad del agua</label>
          <select
            id="lib-estado"
            value={estadoActual}
            onChange={(e) => setEstadoActual(e.target.value as EstadoCalidadAgua)}
          >
            <option value="OPTIMO">OPTIMO</option>
            <option value="ACEPTABLE">ACEPTABLE</option>
            <option value="PRECAUCION">PRECAUCION</option>
            <option value="CRITICO">CRITICO</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="lib-articulo">Artículo informativo</label>
          <textarea
            id="lib-articulo"
            rows={4}
            value={articuloInformativo}
            onChange={(e) => setArticuloInformativo(e.target.value)}
            placeholder="Resumen técnico y recomendaciones para la ciudadanía..."
          />
        </div>

        <button type="submit" className="btn-primary" disabled={enviando}>
          {enviando ? 'Publicando...' : 'Publicar y Liberar'}
        </button>
      </div>
    </form>
  );
}