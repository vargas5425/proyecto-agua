import { useState, type ReactNode } from 'react';
import type { SalidaCampo } from '../../services/adminApi';
import { MuestreoForm } from './MuestreoForm';
import { SalidasCampoList } from './SalidasCampoList';

interface ModalProps {
  titulo: string;
  onClose: () => void;
  children: ReactNode;
}

function Modal({ titulo, onClose, children }: ModalProps) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 6 }}>
          <button
            type="button"
            className="role-btn"
            style={{ background: '#ffffff', border: '1px solid #cbd5e1' }}
            onClick={onClose}
          >
            Cerrar ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

interface PanelTecnicoProps {
  tecnicoId: string;
  salidaCampoId: string;
  cuerpoAguaId: string;
  recargaKey: number;
  onSalidaCampoIdChange: (id: string) => void;
  onCuerpoAguaIdChange: (id: string) => void;
  onMuestreoRegistrado: (muestreoId: string, cuerpoId: string) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function PanelTecnico({
  tecnicoId,
  salidaCampoId,
  cuerpoAguaId,
  recargaKey,
  onSalidaCampoIdChange,
  onCuerpoAguaIdChange,
  onMuestreoRegistrado,
  onSuccess,
  onError,
}: PanelTecnicoProps) {
  const [modalMuestreoAbierto, setModalMuestreoAbierto] = useState(false);

  const handleSeleccionarSalida = (salida: SalidaCampo) => {
    onSalidaCampoIdChange(salida.id);
    if (salida.cuerpoAguaIds[0]) {
      onCuerpoAguaIdChange(salida.cuerpoAguaIds[0]);
    }
    setModalMuestreoAbierto(true);
  };

  return (
    <div className="form-stack">
      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Registro de Muestreos</h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
            Revisa tus salidas asignadas y registra los análisis de campo en modal.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => setModalMuestreoAbierto(true)}
        >
          + Registrar Muestreo
        </button>
      </div>

      <SalidasCampoList
        rol="TECNICO"
        tecnicoIdActivo={tecnicoId}
        recargaKey={recargaKey}
        tamanoPagina={5}
        onSeleccionarParaMuestreo={handleSeleccionarSalida}
        onSuccess={onSuccess}
        onError={onError}
      />

      {modalMuestreoAbierto && (
        <Modal
          titulo="Registrar Muestreo en Campo"
          onClose={() => setModalMuestreoAbierto(false)}
        >
          <MuestreoForm
            salidaCampoId={salidaCampoId}
            cuerpoAguaId={cuerpoAguaId}
            tecnicoId={tecnicoId}
            onSalidaCampoIdChange={onSalidaCampoIdChange}
            onCuerpoAguaIdChange={onCuerpoAguaIdChange}
            onMuestreoRegistrado={(mId, cId) => {
              onMuestreoRegistrado(mId, cId);
              setModalMuestreoAbierto(false);
            }}
            onSuccess={onSuccess}
            onError={onError}
          />
        </Modal>
      )}
    </div>
  );
}