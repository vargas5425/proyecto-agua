import type { CuerpoDeAguaPublico } from '../types/agua';
import { GaleriaMultimedia } from './GaleriaMultimedia';

interface DetalleCuerpoAguaProps {
  cuerpo: CuerpoDeAguaPublico | null;
}

export function DetalleCuerpoAgua({ cuerpo }: DetalleCuerpoAguaProps) {
  if (!cuerpo) {
    return (
      <section className="detalle-card">
        <p style={{ color: '#64748b', margin: 0 }}>
          Selecciona un cuerpo de agua para consultar su información.
        </p>
      </section>
    );
  }

  return (
    <section className="detalle-card">
      <h2 style={{ fontSize: '1.3rem', marginBottom: 4 }}>{cuerpo.nombre}</h2>
      <p className="cuerpo-meta">
        <b>Coordenadas: </b> {cuerpo.latitud}, {cuerpo.longitud}
      </p>
      <p className="cuerpo-meta">
        <b>Comunidad: </b> {cuerpo.comunidad}
      </p>

      {cuerpo.articuloInformativo && (
        <div className="articulo-box">{cuerpo.articuloInformativo}</div>
      )}

      <h3 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Galería Multimedia</h3>
      <GaleriaMultimedia items={cuerpo.galeria} tituloCuerpo={cuerpo.nombre} />

      <h3 style={{ fontSize: '1.05rem', marginTop: 22, marginBottom: 10 }}>
        Muestreos Publicados
      </h3>
      {cuerpo.historialMuestreos.length === 0 ? (
        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
          Aún no hay muestreos liberados para este cuerpo de agua.
        </p>
      ) : (
        <ul className="muestreo-list">
          {cuerpo.historialMuestreos.map((m) => (
            <li key={m.id} className="muestreo-item">
              <strong>{new Date(m.fechaMuestreo).toLocaleDateString()}</strong> — Turbidez:{' '}
              {m.turbidezNtu} NTU | Caudal: {m.caudalM3PorSegundo} m³/s | pH: {m.ph} | O₂:{' '}
              {m.oxigenoDisueltoMgL} mg/L | Temp: {m.temperaturaCelsius} °C
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}