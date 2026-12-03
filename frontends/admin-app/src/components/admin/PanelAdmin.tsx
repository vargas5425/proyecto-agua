import { useState, type ReactNode } from 'react';
import type { SesionUsuario } from '../../services/adminApi';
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
  sesion: SesionUsuario;
  tecnicoId: string;
  cuerpoAguaId: string;
  muestreoId: string;
  recargaSalidas: number;
  onTecnicoIdChange: (id: string) => void;
  onCuerpoAguaIdChange: (id: string) => void;
  onMuestreoIdChange: (id: string) => void;
  onSalidaCreada: (salidaId: string) => void;
  onLogout: () => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function PanelAdmin({
  sesion,
  tecnicoId,
  cuerpoAguaId,
  muestreoId,
  recargaSalidas,
  onTecnicoIdChange,
  onCuerpoAguaIdChange,
  onMuestreoIdChange,
  onSalidaCreada,
  onLogout,
  onSuccess,
  onError,
}: PanelAdminProps) {
  const [modalAbierto, setModalAbierto] = useState<ModalAdminTipo>(null);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div>
          <div className="admin-brand">
            <span>Calidad del Agua</span>
          </div>

          <nav className="admin-nav-list" aria-label="Navegación administrativa">
            <button
              type="button"
              className={`admin-nav-btn ${modalAbierto === null ? 'active' : ''}`}
              onClick={() => setModalAbierto(null)}
            >
              <span>Salidas de Campo</span>
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${modalAbierto === 'cuerpos' ? 'active' : ''}`}
              onClick={() => setModalAbierto('cuerpos')}
            >
              <span>Cuerpos de Agua y Localidades</span>
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${modalAbierto === 'usuarios' ? 'active' : ''}`}
              onClick={() => setModalAbierto('usuarios')}
            >
              <span>Usuarios y Técnicos</span>
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${modalAbierto === 'reporte' ? 'active' : ''}`}
              onClick={() => setModalAbierto('reporte')}
            >
              <span>Reporte Comunidad</span>
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${modalAbierto === 'publicar' ? 'active' : ''}`}
              onClick={() => setModalAbierto('publicar')}
            >
              <span>Liberar Contenido</span>
            </button>
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <a
            href="/"
            className="admin-nav-btn"
            style={{ textDecoration: 'none' }}
          >
            <span>Portal Público</span>
          </a>

          <div className="admin-user-card">
            <div style={{ fontWeight: 700, color: '#0f172a' }}>{sesion.nombre}</div>
            <div style={{ color: '#475569', wordBreak: 'break-all' }}>{sesion.correo}</div>
            <span
              className="badge-step"
              style={{ display: 'inline-block', marginTop: 6, fontSize: '0.7rem' }}
            >
              {sesion.rol}
            </span>
          </div>

          <button
            type="button"
            className="admin-nav-btn"
            onClick={onLogout}
          >
            <span>↪</span>
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <section className="admin-main">
        <SalidasCampoList
          rol="ADMINISTRADOR"
          tecnicoIdActivo={tecnicoId}
          recargaKey={recargaSalidas}
          tamanoPagina={5}
          onAbrirProgramarSalida={() => setModalAbierto('salida')}
          onAbrirLiberarContenido={() => setModalAbierto('publicar')}
          onSuccess={onSuccess}
          onError={onError}
        />
      </section>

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
          titulo="Cuerpos de Agua y Localidades"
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
          titulo="Usuarios y Técnicos"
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