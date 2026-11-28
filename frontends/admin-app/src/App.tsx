import { useState } from 'react';
import { LiberarPublicacionForm } from './components/LiberarPublicacionForm';
import { MuestreoForm } from './components/MuestreoForm';
import { SalidaCampoForm } from './components/SalidaCampoForm';
import { SalidasCampoList } from './components/SalidasCampoList';
import { UbicacionesCuerposPanel } from './components/UbicacionesCuerposPanel';
import type { RolUsuario } from './services/adminApi';

const CUERPO_PIRAI_ID = '50000000-0000-4000-8000-000000000001';
const TECNICO_DEMO_ID = '40000000-0000-4000-8000-000000000002';

export function App() {
  const [rol, setRol] = useState<RolUsuario>('ADMINISTRADOR');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [recargaSalidas, setRecargaSalidas] = useState(0);

  const [tecnicoId, setTecnicoId] = useState(TECNICO_DEMO_ID);
  const [cuerpoAguaId, setCuerpoAguaId] = useState(CUERPO_PIRAI_ID);
  const [salidaCampoId, setSalidaCampoId] = useState('885845d5-aabf-4289-92db-d42390f59e96');
  const [muestreoId, setMuestreoId] = useState('');

  const mostrarExito = (msg: string) => {
    setError('');
    setMensaje(msg);
  };

  const mostrarError = (msg: string) => {
    setMensaje('');
    setError(msg);
  };

  return (
    <main className="app-container">
      <header className="topbar">
        <div>
          <h1 className="topbar-title">Panel Operativo · Calidad del Agua</h1>
          <div className="topbar-subtitle">
            Salidas de campo, captura de evidencias multimedia y liberación pública
          </div>
        </div>

        <div className="role-switcher" role="tablist" aria-label="Rol activo">
          <button
            type="button"
            className={`role-btn ${rol === 'ADMINISTRADOR' ? 'active' : ''}`}
            onClick={() => setRol('ADMINISTRADOR')}
          >
            ADMINISTRADOR
          </button>
          <button
            type="button"
            className={`role-btn ${rol === 'TECNICO' ? 'active' : ''}`}
            onClick={() => setRol('TECNICO')}
          >
            TÉCNICO
          </button>
        </div>
      </header>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {rol === 'ADMINISTRADOR' ? (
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
            tecnicoId={tecnicoId}
            onSalidaCampoIdChange={setSalidaCampoId}
            onCuerpoAguaIdChange={setCuerpoAguaId}
            onMuestreoRegistrado={(nuevoMuestreoId, cuerpoId) => {
              setMuestreoId(nuevoMuestreoId);
              setCuerpoAguaId(cuerpoId);
            }}
            onSuccess={mostrarExito}
            onError={mostrarError}
          />

          <SalidasCampoList
            rol="TECNICO"
            tecnicoIdActivo={tecnicoId}
            recargaKey={recargaSalidas}
            onSeleccionarParaMuestreo={(salida) => {
              setSalidaCampoId(salida.id);
              if (salida.cuerpoAguaIds[0]) {
                setCuerpoAguaId(salida.cuerpoAguaIds[0]);
              }
              mostrarExito(`Salida "${salida.descripcion}" cargada en el formulario de muestreo.`);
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