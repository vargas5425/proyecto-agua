import type { FormEvent } from 'react';
import type { Departamento, Municipio } from '../../../services/adminApi';

interface MunicipiosPanelProps {
  departamentos: Departamento[];
  municipios: Municipio[];
  munDepId: string;
  setMunDepId: (value: string) => void;
  munNombre: string;
  setMunNombre: (value: string) => void;
  editMunId: string | null;
  setEditMunId: (id: string | null) => void;
  editMunDepId: string;
  setEditMunDepId: (value: string) => void;
  editMunNombre: string;
  setEditMunNombre: (value: string) => void;
  handleCrearMunicipio: (e: FormEvent) => Promise<void>;
  handleGuardarMunicipio: (e: FormEvent) => Promise<void>;
  nombreDepPorId: (id: string) => string;
}

export function MunicipiosPanel({
  departamentos,
  municipios,
  munDepId,
  setMunDepId,
  munNombre,
  setMunNombre,
  editMunId,
  setEditMunId,
  editMunDepId,
  setEditMunDepId,
  editMunNombre,
  setEditMunNombre,
  handleCrearMunicipio,
  handleGuardarMunicipio,
  nombreDepPorId,
}: MunicipiosPanelProps) {
  return (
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
  );
}