import { useState } from 'react';
import type { FormEvent } from 'react';
import { liberarContenidoPublico } from '../services/adminApi';
import type { EstadoCalidadAgua } from '../services/adminApi';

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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    try {
      await liberarContenidoPublico({
        cuerpoAguaId: cuerpoAguaId.trim(),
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