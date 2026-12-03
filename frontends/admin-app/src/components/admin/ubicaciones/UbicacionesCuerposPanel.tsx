import { useUbicacionesCuerpos } from './useUbicacionesCuerpos';
import { DepartamentosPanel } from './DepartamentosPanel';
import { MunicipiosPanel } from './MunicipiosPanel';
import { ComunidadesPanel } from './ComunidadesPanel';
import { CuerpoAguaForm } from './CuerpoAguaForm';
import { CuerpoAguaList } from './CuerpoAguaList';

interface UbicacionesCuerposPanelProps {
  onSeleccionarCuerpoAgua: (cuerpoId: string) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function UbicacionesCuerposPanel(props: UbicacionesCuerposPanelProps) {
  const ubicaciones = useUbicacionesCuerpos(props);

  return (
    <section className="card" style={{ marginTop: 20 }}>
      <div className="card-header">
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
          Localidades y Cuerpos de Agua
        </h2>
        <span className="badge-step">Catálogo · Admin</span>
      </div>

      <div className="grid-two" style={{ marginBottom: 20 }}>
        <DepartamentosPanel {...ubicaciones} />
        <MunicipiosPanel {...ubicaciones} />
      </div>

      <ComunidadesPanel {...ubicaciones} />
      <CuerpoAguaForm {...ubicaciones} />
      <CuerpoAguaList {...ubicaciones} />
    </section>
  );
}