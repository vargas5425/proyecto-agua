import type { CuerpoDeAguaPublico, EstadoCalidadAgua } from '../types/agua';
import { resolverUrlMedia } from '../utils/media';

interface ListaCuerposAguaProps {
  cuerpos: CuerpoDeAguaPublico[];
  seleccionadoId: string | null;
  onSeleccionar: (cuerpo: CuerpoDeAguaPublico) => void;
}

// Colores basados en la imagen
function colorEstado(estado: EstadoCalidadAgua): string {
  switch (estado) {
    case 'OPTIMO': return '#10B981'; // Verde
    case 'ACEPTABLE': return '#0EA5E9'; // Azul claro
    case 'PRECAUCION': return '#F59E0B'; // Naranja
    case 'CRITICO': return '#EF4444'; // Rojo
    default: return '#64748B';
  }
}

export function ListaCuerposAgua({ cuerpos, seleccionadoId, onSeleccionar }: ListaCuerposAguaProps) {
  return (
    <section>
      <h2 style={{ fontSize: '1.2rem', marginBottom: '16px', color: '#0A3D62' }}>Cuerpos de Agua</h2>
      <div className="cuerpo-list">
        {cuerpos.map((cuerpo) => {
          const urlPortada = cuerpo.galeria.find((m) => m.tipo === 'IMAGEN')?.url;
          const primeraImagen = urlPortada ? resolverUrlMedia(urlPortada) : 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80';
          const activa = seleccionadoId === cuerpo.id;

          return (
            <button
              key={cuerpo.id}
              type="button"
              onClick={() => onSeleccionar(cuerpo)}
              className={`cuerpo-card ${activa ? 'active' : ''}`}
            >
              <img src={primeraImagen} alt={cuerpo.nombre} className="cuerpo-portada" />
              <div className="cuerpo-card-top">
                <strong>{cuerpo.nombre}</strong>
                <span className="status-badge" style={{ background: colorEstado(cuerpo.estadoActual), color: '#fff' }}>
                  {cuerpo.estadoActual}
                </span>
              </div>
              <div className="cuerpo-meta">
                {cuerpo.tipo} - {cuerpo.municipio}, {cuerpo.departamento}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}