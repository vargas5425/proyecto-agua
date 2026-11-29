import { useEffect, useState } from 'react';
import { LiberarPublicacionForm } from './components/LiberarPublicacionForm';
import { MuestreoForm } from './components/MuestreoForm';
import { ReporteComunidadPanel } from './components/ReporteComunidadPanel';
import { SalidaCampoForm } from './components/SalidaCampoForm';
import { SalidasCampoList } from './components/SalidasCampoList';
import { UbicacionesCuerposPanel } from './components/UbicacionesCuerposPanel';
import { UsuariosPanel } from './components/UsuariosPanel';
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

  return (
    <main className="app-container">
      <header className="topbar">
        <div>
          <h1 className="topbar-title">
            {esAdmin
              ? 'Panel Administrativo · Calidad del Agua'
              : 'Panel Operativo Técnico · Calidad del Agua'}
          </h1>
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

      {esAdmin ? (
        <>
          <div className="grid-two">
            <SalidaCampoForm
              tecnicoId={tecnicoId}
              cuerpoAguaId={cuerpoAguaId}
              onTecnicoIdChange={setTecnicoId}
              onCuerpoAguaIdChange={setCuerpoAguaId}
              onSalidaCreada={(nuevoId) => {
                setSalidaCampoId(nuevoId);
                setRecargaSalidas((k) => k + 1);
              }}
              onSuccess={mostrarExito}
              onError={mostrarError}
            />

            <LiberarPublicacionForm
              cuerpoAguaId={cuerpoAguaId}
              muestreoId={muestreoId}
              onCuerpoAguaIdChange={setCuerpoAguaId}
              onMuestreoIdChange={setMuestreoId}
              onSuccess={mostrarExito}
              onError={mostrarError}
            />
          </div>

          <UbicacionesCuerposPanel
            onSeleccionarCuerpoAgua={(id) => {
              setCuerpoAguaId(id);
              mostrarExito(`Cuerpo de agua ${id} seleccionado.`);
            }}
            onSuccess={mostrarExito}
            onError={mostrarError}
          />

          <ReporteComunidadPanel onSuccess={mostrarExito} onError={mostrarError} />

          <UsuariosPanel
            onSeleccionarTecnico={(id) => {
              setTecnicoId(id);
              mostrarExito(`Técnico ${id} seleccionado.`);
            }}
            onSuccess={mostrarExito}
            onError={mostrarError}
          />

          <SalidasCampoList
            rol="ADMINISTRADOR"
            tecnicoIdActivo={tecnicoId}
            recargaKey={recargaSalidas}
            onSuccess={mostrarExito}
            onError={mostrarError}
          />
        </>
      ) : (
        <>
          <MuestreoForm
            salidaCampoId={salidaCampoId}
            cuerpoAguaId={cuerpoAguaId}
            tecnicoId={sesion.id}
            onSalidaCampoIdChange={setSalidaCampoId}
            onCuerpoAguaIdChange={setCuerpoAguaId}
            onMuestreoRegistrado={(nuevoMuestreoId) => {
              setMuestreoId(nuevoMuestreoId);
            }}
            onSuccess={mostrarExito}
            onError={mostrarError}
          />

          <SalidasCampoList
            rol="TECNICO"
            tecnicoIdActivo={sesion.id}
            recargaKey={recargaSalidas}
            onSeleccionarParaMuestreo={(salida) => {
              setSalidaCampoId(salida.id);
              if (salida.cuerpoAguaIds[0]) {
                setCuerpoAguaId(salida.cuerpoAguaIds[0]);
              }
              mostrarExito(`Salida "${salida.descripcion}" cargada para muestreo.`);
            }}
            onSuccess={mostrarExito}
            onError={mostrarError}
          />
        </>
      )}
    </main>
  );
}

export default App;