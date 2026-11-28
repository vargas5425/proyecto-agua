import { useState } from 'react';
import type { FormEvent } from 'react';
import { registrarMuestreo, subirArchivosMultimedia } from '../services/adminApi';

interface MuestreoFormProps {
  salidaCampoId: string;
  cuerpoAguaId: string;
  tecnicoId: string;
  onSalidaCampoIdChange: (id: string) => void;
  onCuerpoAguaIdChange: (id: string) => void;
  onMuestreoRegistrado: (muestreoId: string, cuerpoId: string) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function MuestreoForm({
  salidaCampoId,
  cuerpoAguaId,
  tecnicoId,
  onSalidaCampoIdChange,
  onCuerpoAguaIdChange,
  onMuestreoRegistrado,
  onSuccess,
  onError,
}: MuestreoFormProps) {
  const [turbidezNtu, setTurbidezNtu] = useState('11.5');
  const [anchoMetros, setAnchoMetros] = useState('18');
  const [profundidadMetros, setProfundidadMetros] = useState('1.4');
  const [velocidadMs, setVelocidadMs] = useState('0.7');
  const [ph, setPh] = useState('7.4');
  const [oxigenoMgL, setOxigenoMgL] = useState('8.2');
  const [temperaturaC, setTemperaturaC] = useState('24.0');
  const [descripcionArchivo, setDescripcionArchivo] = useState('Evidencia de campo');
  const [archivos, setArchivos] = useState<FileList | null>(null);
  const [ultimoMuestreoId, setUltimoMuestreoId] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    try {
      let galeria: Array<{
        id: string;
        url: string;
        tipo: 'IMAGEN' | 'VIDEO';
        descripcion?: string;
      }> = [];

      if (archivos && archivos.length > 0) {
        const subidos = await subirArchivosMultimedia(archivos);
        galeria = subidos.map((a) => ({
          id: a.id,
          url: a.url,
          tipo: a.tipo,
          descripcion: descripcionArchivo.trim() || a.nombreOriginal,
        }));
      }

      const muestreo = await registrarMuestreo(tecnicoId.trim(), {
        salidaCampoId: salidaCampoId.trim(),
        cuerpoAguaId: cuerpoAguaId.trim(),
        turbidezNtu: Number(turbidezNtu),
        anchoMetros: Number(anchoMetros),
        profundidadMediaMetros: Number(profundidadMetros),
        velocidadMediaMetrosPorSegundo: Number(velocidadMs),
        ph: Number(ph),
        oxigenoDisueltoMgL: Number(oxigenoMgL),
        temperaturaCelsius: Number(temperaturaC),
        galeria,
      });

      setUltimoMuestreoId(muestreo.id);
      onMuestreoRegistrado(muestreo.id, cuerpoAguaId.trim());
      onSuccess(
        `Muestreo registrado (ID: ${muestreo.id}). Caudal: ${muestreo.caudalM3PorSegundo} m³/s · Evidencias: ${galeria.length}.`
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al registrar muestreo');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <div className="card-header">
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Registrar Muestreo en Campo</h2>
        <span className="badge-step">Paso 2 · Técnico</span>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="m-salida">ID Salida de Campo</label>
          <input
            id="m-salida"
            value={salidaCampoId}
            onChange={(e) => onSalidaCampoIdChange(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="m-cuerpo">ID Cuerpo de Agua</label>
          <input
            id="m-cuerpo"
            value={cuerpoAguaId}
            onChange={(e) => onCuerpoAguaIdChange(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="m-turbidez">Turbidez (NTU)</label>
          <input
            id="m-turbidez"
            type="number"
            step="0.01"
            value={turbidezNtu}
            onChange={(e) => setTurbidezNtu(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="m-ancho">Ancho cauce (m)</label>
          <input
            id="m-ancho"
            type="number"
            step="0.01"
            value={anchoMetros}
            onChange={(e) => setAnchoMetros(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="m-prof">Profundidad media (m)</label>
          <input
            id="m-prof"
            type="number"
            step="0.01"
            value={profundidadMetros}
            onChange={(e) => setProfundidadMetros(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="m-vel">Velocidad media (m/s)</label>
          <input
            id="m-vel"
            type="number"
            step="0.01"
            value={velocidadMs}
            onChange={(e) => setVelocidadMs(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="m-ph">pH (0 - 14)</label>
          <input
            id="m-ph"
            type="number"
            step="0.01"
            value={ph}
            onChange={(e) => setPh(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="m-od">Oxígeno Disuelto (mg/L)</label>
          <input
            id="m-od"
            type="number"
            step="0.01"
            value={oxigenoMgL}
            onChange={(e) => setOxigenoMgL(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="m-temp">Temperatura (°C)</label>
          <input
            id="m-temp"
            type="number"
            step="0.01"
            value={temperaturaC}
            onChange={(e) => setTemperaturaC(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="m-desc-media">Descripción de evidencia</label>
          <input
            id="m-desc-media"
            value={descripcionArchivo}
            onChange={(e) => setDescripcionArchivo(e.target.value)}
            placeholder="Ej. Toma de muestra o video del cauce"
          />
        </div>

        <div className="field field-full">
          <label htmlFor="m-archivos">Imágenes o videos (múltiples permitidos)</label>
          <input
            id="m-archivos"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
            onChange={(e) => setArchivos(e.target.files)}
          />
        </div>
      </div>

      <button type="submit" className="btn-primary" style={{ marginTop: 16 }} disabled={enviando}>
        {enviando ? 'Subiendo y registrando...' : 'Subir Evidencia y Registrar Muestreo'}
      </button>

      {ultimoMuestreoId && (
        <div className="meta-box">
          <strong>Último muestreo registrado:</strong> {ultimoMuestreoId}
        </div>
      )}
    </form>
  );
}