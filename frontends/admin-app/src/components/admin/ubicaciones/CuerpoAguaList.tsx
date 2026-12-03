import type { CuerpoDeAgua } from '../../../services/adminApi';

interface CuerpoAguaListProps {
  cuerpos: CuerpoDeAgua[];
  nombreComPorId: (id: string) => string;
  onSeleccionarCuerpoAgua: (cuerpoId: string) => void;
  iniciarEdicionCuerpo: (cuerpo: CuerpoDeAgua) => void;
}

export function CuerpoAguaList({
  cuerpos,
  nombreComPorId,
  onSeleccionarCuerpoAgua,
  iniciarEdicionCuerpo,
}: CuerpoAguaListProps) {
  return (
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
  );
}