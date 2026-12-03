import { useEffect, useState, type MouseEvent } from 'react';
import controlImg from './assets/control.jfif';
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
  if (path.length > 1 && path.endsWith('/')) return path.slice(0, -1);
  return path || '/';
}

export function App() {
  const [ruta, setRuta] = useState<string>(() => leerRutaActual());
  const [sesion, setSesion] = useState<SesionUsuario | null>(() => obtenerSesionGuardada());
  const [cuerpos, setCuerpos] = useState<CuerpoDeAguaPublico[]>([]);
  const [seleccionado, setSeleccionado] = useState<CuerpoDeAguaPublico | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const onPopState = () => setRuta(leerRutaActual());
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

  const handleClickInicio = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    navegarA('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClickCuerpos = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.history.pushState({}, '', '/cuerpos');
    setRuta('/cuerpos');
    document.getElementById('cuerpos')?.scrollIntoView({ behavior: 'smooth' });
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

  if (esRutaLogin) {
    return (
      <main className="public-container">
        <LoginView onLoginExitoso={handleLoginExitoso} onVolverPublico={() => navegarA('/')} />
      </main>
    );
  }

  return (
    <div className="landing-page">
      {/* HEADER / NAVBAR */}
      <header className="navbar">
        <div
          className="logo-container"
          onClick={() => navegarA('/')}
          style={{ cursor: 'pointer' }}
        >
          <span className="logo-text">Calidad-Agua</span>
        </div>

        <nav className="nav-links">
          <a
            href="/"
            className={ruta === '/' ? 'active' : ''}
            onClick={handleClickInicio}
          >
            Inicio
          </a>
          <a
            href="/cuerpos"
            className={ruta === '/cuerpos' ? 'active' : ''}
            onClick={handleClickCuerpos}
          >
            Cuerpos de Agua
          </a>
        </nav>

        <div className="nav-actions">
          {sesion ? (
            <>
              <button type="button" className="btn-outline" onClick={() => navegarA('/admin')}>
                Ir al Panel ({sesion.rol})
              </button>
              <button type="button" className="btn-danger" onClick={handleLogout}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <button type="button" className="btn-primary" onClick={() => navegarA('/login')}>
              Acceder al Sistema
            </button>
          )}
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Monitoreo Inteligente y Control de la Calidad del Agua</h1>
          <p>
            Una plataforma pública y centralizada para la consulta, trazabilidad y gestión ambiental en
            comunidades.
          </p>
        </div>
        <div className="hero-image-container">
          <img src={controlImg} alt="Panel de Control AquaGuard" className="hero-image" />
        </div>
      </section>

      {/* DASHBOARD SECTION (Tarjetas) */}
      <section className="dashboard-section" id="cuerpos">
        <div className="dashboard-card">
          {cargando ? (
            <p style={{ padding: '20px' }}>Cargando cuerpos de agua...</p>
          ) : (
            <div className="dashboard-grid">
              {/* Columna Izquierda: Lista */}
              <div className="col-list">
                <ListaCuerposAgua
                  cuerpos={cuerpos}
                  seleccionadoId={seleccionado?.id ?? null}
                  onSeleccionar={setSeleccionado}
                />
              </div>
              {/* Columna Derecha: Detalle */}
              <div className="col-detail">
                <DetalleCuerpoAgua cuerpo={seleccionado} />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default App;