import type { FormEvent } from 'react';
import type { Comunidad, Municipio } from '../../../services/adminApi';

interface ComunidadesPanelProps {
  municipios: Municipio[];
  comunidades: Comunidad[];
  comMunId: string;
  setComMunId: (value: string) => void;
  comNombre: string;
  setComNombre: (value: string) => void;
  editComId: string | null;
  setEditComId: (id: string | null) => void;
  editComMunId: string;
  setEditComMunId: (value: string) => void;
  editComNombre: string;
  setEditComNombre: (value: string) => void;
  handleCrearComunidad: (e: FormEvent) => Promise<void>;
  handleGuardarComunidad: (e: FormEvent) => Promise<void>;
  nombreDepPorId: (id: string) => string;
  nombreMunPorId: (id: string) => string;
}

export function ComunidadesPanel({
  municipios,
  comunidades,
  comMunId,
  setComMunId,
  comNombre,
  setComNombre,
  editComId,
  setEditComId,
  editComMunId,
  setEditComMunId,
  editComNombre,
  setEditComNombre,
  handleCrearComunidad,
  handleGuardarComunidad,
  nombreDepPorId,
  nombreMunPorId,
}: ComunidadesPanelProps) {
  return (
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
  );
}