import { useEffect, useState } from 'react';
import { DetalleCuerpoAgua } from './components/DetalleCuerpoAgua';
import { ListaCuerposAgua } from './components/ListaCuerposAgua';
import { LoginView } from './components/LoginView';
import {
  cerrarSesion,
  obtenerCuerposDeAguaPublicos,
  obtenerSesionGuardada,
  type SesionUsuario,
} from './services/publicApi';
import type { CuerpoDeAguaPublico } from './types/agua';

function leerRutaActual(): string {
  const path = window.location.pathname;
  if (path.length > 1 && path.endsWith('/')) {
    return path.slice(0, -1);
  }
  return path || '/';
}

export function App() {
  const [ruta, setRuta] = useState<string>(() => leerRutaActual());
  const [sesion, setSesion] = useState<SesionUsuario | null>(() => obtenerSesionGuardada());

  const [cuerpos, setCuerpos] = useState<CuerpoDeAguaPublico[]>([]);
  const [seleccionado, setSeleccionado] = useState<CuerpoDeAguaPublico | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const onPopState = () => {
      setRuta(leerRutaActual());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    obtenerCuerposDeAguaPublicos().then((lista) => {
      setCuerpos(lista);
      setSeleccionado(lista[0] ?? null);
      setCargando(false);
    });
  }, []);

  const navegarA = (nuevaRuta: string) => {
    if (nuevaRuta === '/admin') {
      window.location.assign('/admin/');
      return;
    }
    window.history.pushState({}, '', nuevaRuta);
    setRuta(leerRutaActual());
  };

  const handleLoginExitoso = (usuario: SesionUsuario) => {
    setSesion(usuario);
    window.location.assign('/admin/');
  };

  const handleLogout = () => {
    cerrarSesion();
    setSesion(null);
    navegarA('/login');
  };

  const esRutaLogin = ruta === '/login';

  return (
    <main className="public-container">
      <nav
        aria-label="Navegación principal"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          padding: '12px 18px',
          marginBottom: 18,
          borderRadius: 12,
          border: '1px solid #cbd5e1',
          background: '#ffffff',
        }}
      >
        <button
          type="button"
          onClick={() => navegarA('/')}
          style={{
            padding: '7px 12px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            background: ruta === '/' ? '#0f172a' : '#f8fafc',
            color: ruta === '/' ? '#ffffff' : '#0f172a',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Inicio
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {sesion && (
            <button
              type="button"
              onClick={() => navegarA('/admin')}
              style={{
                padding: '7px 12px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                color: '#0f172a',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Ir al Panel ({sesion.rol})
            </button>
          )}

          {!sesion ? (
            <button
              type="button"
              onClick={() => navegarA('/login')}
              style={{
                padding: '7px 14px',
                borderRadius: 8,
                border: 'none',
                background: '#0284c7',
                color: '#ffffff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Login
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              style={{
                padding: '7px 12px',
                borderRadius: 8,
                border: '1px solid #fca5a5',
                background: '#fee2e2',
                color: '#991b1b',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cerrar sesión
            </button>
          )}
        </div>
      </nav>

      {esRutaLogin ? (
        <LoginView
          onLoginExitoso={handleLoginExitoso}
          onVolverPublico={() => navegarA('/')}
        />
      ) : (
        <>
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
        </>
      )}
    </main>
  );
}

export default App;