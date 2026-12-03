import { useState } from 'react';
import type { FormEvent } from 'react';
import { programarSalidaCampo } from '../../services/adminApi';

interface SalidaCampoFormProps {
  tecnicoId: string;
  cuerpoAguaId: string;
  onTecnicoIdChange: (id: string) => void;
  onCuerpoAguaIdChange: (id: string) => void;
  onSalidaCreada: (salidaId: string) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function SalidaCampoForm({
  tecnicoId,
  cuerpoAguaId,
  onTecnicoIdChange,
  onCuerpoAguaIdChange,
  onSalidaCreada,
  onSuccess,
  onError,
}: SalidaCampoFormProps) {
  const [descripcion, setDescripcion] = useState('Muestreo de control hidrológico');
  const [fechaInicio, setFechaInicio] = useState('2026-12-01T08:00');
  const [fechaFin, setFechaFin] = useState('2026-12-01T14:00');
  const [ultimoId, setUltimoId] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    try {
      const salida = await programarSalidaCampo({
        descripcion,
        fechaInicio: new Date(fechaInicio).toISOString(),
        fechaFin: new Date(fechaFin).toISOString(),
        tecnicoIds: [tecnicoId.trim()],
        cuerpoAguaIds: [cuerpoAguaId.trim()],
      });
      setUltimoId(salida.id);
      onSalidaCreada(salida.id);
      onSuccess(`Salida de campo creada con ID: ${salida.id}`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al programar salida de campo');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <div className="card-header">
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Programar Salida de Campo</h2>
        <span className="badge-step">Paso 1 · Admin</span>
      </div>

      <div className="form-stack">
        <div className="field">
          <label htmlFor="salida-desc">Descripción</label>
          <input
            id="salida-desc"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            required
          />
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="salida-inicio">Fecha y hora inicio</label>
            <input
              id="salida-inicio"
              type="datetime-local"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="salida-fin">Fecha y hora fin</label>
            <input
              id="salida-fin"
              type="datetime-local"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="salida-tecnico">ID Técnico</label>
            <input
              id="salida-tecnico"
              value={tecnicoId}
              onChange={(e) => onTecnicoIdChange(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="salida-cuerpo">ID Cuerpo de Agua</label>
            <input
              id="salida-cuerpo"
              value={cuerpoAguaId}
              onChange={(e) => onCuerpoAguaIdChange(e.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={enviando}>
          {enviando ? 'Guardando...' : 'Guardar Salida de Campo'}
        </button>
      </div>

      {ultimoId && (
        <div className="meta-box">
          <strong>Última salida generada:</strong> {ultimoId}
        </div>
      )}
    </form>
  );
}