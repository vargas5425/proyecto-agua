import type { MedioAdjunto } from '../types/agua';

interface GaleriaMultimediaProps {
  items: MedioAdjunto[];
  tituloCuerpo: string;
}

export function GaleriaMultimedia({ items, tituloCuerpo }: GaleriaMultimediaProps) {
  if (items.length === 0) {
    return (
      <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
        No hay evidencias multimedia publicadas para este cuerpo de agua.
      </p>
    );
  }

  return (
    <div className="galeria-grid">
      {items.map((item) => (
        <figure key={item.id} className="media-item" style={{ margin: 0 }}>
          {item.tipo === 'VIDEO' ? (
            <video src={item.url} controls preload="metadata" />
          ) : (
            <img src={item.url} alt={item.descripcion || tituloCuerpo} />
          )}
          <figcaption className="media-caption">
            {item.descripcion || `${item.tipo} · ${tituloCuerpo}`}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}