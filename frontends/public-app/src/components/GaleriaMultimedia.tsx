import type { MedioAdjunto } from '../types/agua';
import { resolverUrlMedia } from '../utils/media';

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
      {items.map((item) => {
        const src = resolverUrlMedia(item.url);

        return (
          <figure key={item.id} className="media-item" style={{ margin: 0 }}>
            {item.tipo === 'VIDEO' ? (
              <video src={src} controls preload="metadata" />
            ) : (
              <img src={src} alt={item.descripcion || tituloCuerpo} />
            )}
            <figcaption className="media-caption">
              {item.descripcion || `${item.tipo} · ${tituloCuerpo}`}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}