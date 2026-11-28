import { useEffect, useState } from 'react';
import { DetalleCuerpoAgua } from './components/DetalleCuerpoAgua';
import { ListaCuerposAgua } from './components/ListaCuerposAgua';
import { obtenerCuerposDeAguaPublicos } from './services/publicApi';
import type { CuerpoDeAguaPublico } from './types/agua';

export function App() {
  const [cuerpos, setCuerpos] = useState<CuerpoDeAguaPublico[]>([]);
  const [seleccionado, setSeleccionado] = useState<CuerpoDeAguaPublico | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    obtenerCuerposDeAguaPublicos().then((lista) => {
      setCuerpos(lista);
      setSeleccionado(lista[0] ?? null);
      setCargando(false);
    });
  }, []);

  return (
    <main className="public-container">
      <header className="public-header">
        <h1 style={{ margin: 0, fontSize: '1.55rem' }}>Portal Público de Calidad del Agua</h1>
        <p className="public-subtitle">
          Estado hídrico, galería multimedia, artículos informativos e historial técnico liberado.
        </p>
      </header>

      {cargando ? (
        <p>Cargando cuerpos de agua...</p>
      ) : (
        <div className="public-layout">
          <ListaCuerposAgua
            cuerpos={cuerpos}
            seleccionadoId={seleccionado?.id ?? null}
            onSeleccionar={setSeleccionado}
          />
          <DetalleCuerpoAgua cuerpo={seleccionado} />
        </div>
      )}
    </main>
  );
}

export default App;