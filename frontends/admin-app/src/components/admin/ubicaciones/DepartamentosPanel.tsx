import type { FormEvent } from 'react';
import type { Departamento } from '../../../services/adminApi';

interface DepartamentosPanelProps {
  departamentos: Departamento[];
  depNombre: string;
  setDepNombre: (value: string) => void;
  editDepId: string | null;
  setEditDepId: (id: string | null) => void;
  editDepNombre: string;
  setEditDepNombre: (value: string) => void;
  handleCrearDepartamento: (e: FormEvent) => Promise<void>;
  handleGuardarDepartamento: (e: FormEvent) => Promise<void>;
}

export function DepartamentosPanel({
  departamentos,
  depNombre,
  setDepNombre,
  editDepId,
  setEditDepId,
  editDepNombre,
  setEditDepNombre,
  handleCrearDepartamento,
  handleGuardarDepartamento,
}: DepartamentosPanelProps) {
  return (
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
  );
}