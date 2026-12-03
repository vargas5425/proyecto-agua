import { useState, type ReactNode } from 'react';
import { SalidasCampoList } from '../tecnico/SalidasCampoList';
import { LiberarPublicacionForm } from './LiberarPublicacionForm';
import { ReporteComunidadPanel } from './ReporteComunidadPanel';
import { SalidaCampoForm } from './SalidaCampoForm';
import { UbicacionesCuerposPanel } from './UbicacionesCuerposPanel';
import { UsuariosPanel } from './UsuariosPanel';

type ModalAdminTipo =
  | 'salida'
  | 'publicar'
  | 'cuerpos'
  | 'usuarios'
  | 'reporte'
  | null;

interface ModalFlotanteProps {
  titulo: string;
  onClose: () => void;
  children: ReactNode;
}

function ModalFlotante({ titulo, onClose, children }: ModalFlotanteProps) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#0f172a',
            color: '#ffffff',
            padding: '10px 14px',
            borderRadius: '12px 12px 0 0',
          }}
        >
          <strong style={{ fontSize: '0.95rem' }}>{titulo}</strong>
          <button
            type="button"
            className="role-btn"
            style={{ background: '#1e293b', color: '#ffffff', border: '1px solid #334155' }}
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

interface PanelAdminProps {
  tecnicoId: string;
  cuerpoAguaId: string;
  muestreoId: string;
  recargaSalidas: number;
  onTecnicoIdChange: (id: string) => void;
  onCuerpoAguaIdChange: (id: string) => void;
  onMuestreoIdChange: (id: string) => void;
  onSalidaCreada: (salidaId: string) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function PanelAdmin({
  tecnicoId,
  cuerpoAguaId,
  muestreoId,
  recargaSalidas,
  onTecnicoIdChange,
  onCuerpoAguaIdChange,
  onMuestreoIdChange,
  onSalidaCreada,
  onSuccess,
  onError,
}: PanelAdminProps) {
  const [modalAbierto, setModalAbierto] = useState<ModalAdminTipo>(null);

  return (
    <div className="form-stack">
      {/* Barra de acciones que abren cada formulario/módulo en modal flotante */}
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
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Acciones Administrativas</h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
            Abre cualquier formulario o gestión en ventana flotante sin salir de la vista principal.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setModalAbierto('salida')}
          >
            + Programar Salida
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setModalAbierto('publicar')}
          >
            Liberar Contenido
          </button>
          <button
            type="button"
            className="role-btn"
            style={{ border: '1px solid #cbd5e1', background: '#f8fafc' }}
            onClick={() => setModalAbierto('cuerpos')}
          >
            Cuerpos de Agua y Localidades
          </button>
          <button
            type="button"
            className="role-btn"
            style={{ border: '1px solid #cbd5e1', background: '#f8fafc' }}
            onClick={() => setModalAbierto('usuarios')}
          >
            Usuarios
          </button>
          <button
            type="button"
            className="role-btn"
            style={{ border: '1px solid #cbd5e1', background: '#f8fafc' }}
            onClick={() => setModalAbierto('reporte')}
          >
            Reporte Comunidad
          </button>
        </div>
      </div>

      {/* Vista principal: Salidas de Campo Programadas con paginación */}
      <SalidasCampoList
        rol="ADMINISTRADOR"
        tecnicoIdActivo={tecnicoId}
        recargaKey={recargaSalidas}
        tamanoPagina={5}
        onSuccess={onSuccess}
        onError={onError}
      />

      {modalAbierto === 'salida' && (
        <ModalFlotante titulo="Programar Salida de Campo" onClose={() => setModalAbierto(null)}>
          <SalidaCampoForm
            tecnicoId={tecnicoId}
            cuerpoAguaId={cuerpoAguaId}
            onTecnicoIdChange={onTecnicoIdChange}
            onCuerpoAguaIdChange={onCuerpoAguaIdChange}
            onSalidaCreada={(nuevoId) => {
              onSalidaCreada(nuevoId);
              setModalAbierto(null);
            }}
            onSuccess={onSuccess}
            onError={onError}
          />
        </ModalFlotante>
      )}

      {modalAbierto === 'publicar' && (
        <ModalFlotante
          titulo="Liberar Contenido al Público"
          onClose={() => setModalAbierto(null)}
        >
          <LiberarPublicacionForm
            cuerpoAguaId={cuerpoAguaId}
            muestreoId={muestreoId}
            onCuerpoAguaIdChange={onCuerpoAguaIdChange}
            onMuestreoIdChange={onMuestreoIdChange}
            onSuccess={(msg) => {
              onSuccess(msg);
              setModalAbierto(null);
            }}
            onError={onError}
          />
        </ModalFlotante>
      )}

      {modalAbierto === 'cuerpos' && (
        <ModalFlotante
          titulo="Localidades y Cuerpos de Agua"
          onClose={() => setModalAbierto(null)}
        >
          <UbicacionesCuerposPanel
            onSeleccionarCuerpoAgua={(id) => {
              onCuerpoAguaIdChange(id);
              onSuccess(`Cuerpo de agua ${id} seleccionado.`);
            }}
            onSuccess={onSuccess}
            onError={onError}
          />
        </ModalFlotante>
      )}

      {modalAbierto === 'usuarios' && (
        <ModalFlotante
          titulo="Gestión de Usuarios"
          onClose={() => setModalAbierto(null)}
        >
          <UsuariosPanel
            onSeleccionarTecnico={(id) => {
              onTecnicoIdChange(id);
              onSuccess(`Técnico ${id} seleccionado.`);
            }}
            onSuccess={onSuccess}
            onError={onError}
          />
        </ModalFlotante>
      )}

      {modalAbierto === 'reporte' && (
        <ModalFlotante
          titulo="Reporte de Análisis por Comunidad"
          onClose={() => setModalAbierto(null)}
        >
          <ReporteComunidadPanel onSuccess={onSuccess} onError={onError} />
        </ModalFlotante>
      )}
    </div>
  );
}