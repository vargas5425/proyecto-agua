import type { CuerpoDeAguaPublico, EstadoCalidadAgua } from '../types/agua';
import { resolverUrlMedia } from '../utils/media';

interface ListaCuerposAguaProps {
  cuerpos: CuerpoDeAguaPublico[];
  seleccionadoId: string | null;
  onSeleccionar: (cuerpo: CuerpoDeAguaPublico) => void;
}

function colorEstado(estado: EstadoCalidadAgua): string {
  switch (estado) {
    case 'OPTIMO':
      return '#15803d';
    case 'ACEPTABLE':
      return '#0369a1';
    case 'PRECAUCION':
      return '#b45309';
    case 'CRITICO':
      return '#b91c1c';
    default:
      return '#475569';
  }
}

export function ListaCuerposAgua({
  cuerpos,
  seleccionadoId,
  onSeleccionar,
}: ListaCuerposAguaProps) {
  return (
    <section>
      <h2 style={{ fontSize: '1.15rem', marginBottom: 12 }}>Cuerpos de Agua</h2>
      <div className="cuerpo-list">
        {cuerpos.map((cuerpo) => {
          const urlPortada = cuerpo.galeria.find((m) => m.tipo === 'IMAGEN')?.url;
          const primeraImagen = urlPortada ? resolverUrlMedia(urlPortada) : undefined;
          const activa = seleccionadoId === cuerpo.id;

          return (
            <button
              key={cuerpo.id}
              type="button"
              onClick={() => onSeleccionar(cuerpo)}
              className={`cuerpo-card ${activa ? 'active' : ''}`}
            >
              {primeraImagen && (
                <img src={primeraImagen} alt={cuerpo.nombre} className="cuerpo-portada" />
              )}
              <div className="cuerpo-card-top">
                <strong>{cuerpo.nombre}</strong>
                <span
                  className="status-badge"
                  style={{ background: colorEstado(cuerpo.estadoActual) }}
                >
                  {cuerpo.estadoActual}
                </span>
              </div>
              <div className="cuerpo-meta">
                {cuerpo.tipo} · {cuerpo.municipio}, {cuerpo.departamento}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}