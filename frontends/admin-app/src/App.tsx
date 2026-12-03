import { useEffect, useState } from 'react';
import { PanelAdmin } from './components/admin/PanelAdmin';
import { PanelTecnico } from './components/tecnico/PanelTecnico';
import {
  cerrarSesion,
  obtenerSesionGuardada,
  type SesionUsuario,
} from './services/adminApi';

const CUERPO_PIRAI_ID = '50000000-0000-4000-8000-000000000001';
const SALIDA_DEMO_ID = '885845d5-aabf-4289-92db-d42390f59e96';

export function App() {
  const [sesion] = useState<SesionUsuario | null>(() => obtenerSesionGuardada());
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [recargaSalidas, setRecargaSalidas] = useState(0);

  const [tecnicoId, setTecnicoId] = useState(() =>
    sesion?.rol === 'TECNICO' ? sesion.id : '40000000-0000-4000-8000-000000000002'
  );
  const [cuerpoAguaId, setCuerpoAguaId] = useState(CUERPO_PIRAI_ID);
  const [salidaCampoId, setSalidaCampoId] = useState(SALIDA_DEMO_ID);
  const [muestreoId, setMuestreoId] = useState('');

  useEffect(() => {
    if (!sesion) {
      window.location.replace('/login');
    }
  }, [sesion]);

  const mostrarExito = (msg: string) => {
    setError('');
    setMensaje(msg);
  };

  const mostrarError = (msg: string) => {
    setMensaje('');
    setError(msg);
  };

  const handleLogout = () => {
    cerrarSesion();
    window.location.replace('/login');
  };

  if (!sesion) {
    return null;
  }

  const esAdmin = sesion.rol === 'ADMINISTRADOR';

  if (esAdmin) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f172a', padding: '12px 16px 32px' }}>
        <header className="admin-banner-header">
          <h1>Panel Administrativo · Calidad del Agua</h1>
        </header>

        <div style={{ maxWidth: 1320, margin: '0 auto' }}>
          {mensaje && <div className="alert alert-success">{mensaje}</div>}
          {error && <div className="alert alert-error">{error}</div>}
        </div>

        <PanelAdmin
          sesion={sesion}
          tecnicoId={tecnicoId}
          cuerpoAguaId={cuerpoAguaId}
          muestreoId={muestreoId}
          recargaSalidas={recargaSalidas}
          onTecnicoIdChange={setTecnicoId}
          onCuerpoAguaIdChange={setCuerpoAguaId}
          onMuestreoIdChange={setMuestreoId}
          onSalidaCreada={(nuevoId) => {
            setSalidaCampoId(nuevoId);
            setRecargaSalidas((k) => k + 1);
          }}
          onLogout={handleLogout}
          onSuccess={mostrarExito}
          onError={mostrarError}
        />
      </div>
    );
  }

  return (
    <main className="app-container">
      <header className="topbar">
        <div>
          <h1 className="topbar-title">Panel Operativo Técnico · Calidad del Agua</h1>
          <div className="topbar-subtitle">
            {sesion.nombre} · {sesion.correo}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <a href="/" className="role-btn" style={{ textDecoration: 'none' }}>
            Portal Público
          </a>
          <span className="badge-step">{sesion.rol}</span>
          <button type="button" className="role-btn" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </header>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <PanelTecnico
        tecnicoId={sesion.id}
        salidaCampoId={salidaCampoId}
        cuerpoAguaId={cuerpoAguaId}
        recargaKey={recargaSalidas}
        onSalidaCampoIdChange={setSalidaCampoId}
        onCuerpoAguaIdChange={setCuerpoAguaId}
        onMuestreoRegistrado={(nuevoMuestreoId, cuerpoId) => {
          setMuestreoId(nuevoMuestreoId);
          if (cuerpoId) {
            setCuerpoAguaId(cuerpoId);
          }
          setRecargaSalidas((k) => k + 1);
        }}
        onSuccess={mostrarExito}
        onError={mostrarError}
      />
    </main>
  );
}

export default App;