import type { FormEvent } from 'react';
import type {
  Comunidad,
  MedioAdjunto,
  Municipio,
  TipoCuerpoAgua,
} from '../../../services/adminApi';

interface CuerpoAguaFormProps {
  comunidades: Comunidad[];
  editCuerpoId: string | null;
  cuerpoComId: string;
  setCuerpoComId: (value: string) => void;
  cuerpoNombre: string;
  setCuerpoNombre: (value: string) => void;
  cuerpoTipo: TipoCuerpoAgua;
  setCuerpoTipo: (value: TipoCuerpoAgua) => void;
  cuerpoLat: string;
  setCuerpoLat: (value: string) => void;
  cuerpoLng: string;
  setCuerpoLng: (value: string) => void;
  cuerpoDescMedia: string;
  setCuerpoDescMedia: (value: string) => void;
  setCuerpoArchivos: (files: FileList | null) => void;
  cuerpoGaleriaActual: MedioAdjunto[];
  setCuerpoGaleriaActual: (
    updater: (prev: MedioAdjunto[]) => MedioAdjunto[]
  ) => void;
  guardandoCuerpo: boolean;
  limpiarFormCuerpo: () => void;
  handleSubmitCuerpo: (e: FormEvent) => Promise<void>;
  nombreMunPorId: (id: string) => string;
}

export function CuerpoAguaForm({
  comunidades,
  editCuerpoId,
  cuerpoComId,
  setCuerpoComId,
  cuerpoNombre,
  setCuerpoNombre,
  cuerpoTipo,
  setCuerpoTipo,
  cuerpoLat,
  setCuerpoLat,
  cuerpoLng,
  setCuerpoLng,
  cuerpoDescMedia,
  setCuerpoDescMedia,
  setCuerpoArchivos,
  cuerpoGaleriaActual,
  setCuerpoGaleriaActual,
  guardandoCuerpo,
  limpiarFormCuerpo,
  handleSubmitCuerpo,
  nombreMunPorId,
}: CuerpoAguaFormProps) {
  return (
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
            {comunidades.map((c: Comunidad & { municipioId: Municipio['id'] }) => (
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
  );
}