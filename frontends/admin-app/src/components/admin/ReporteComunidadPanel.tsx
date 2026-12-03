import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { listarComunidades, obtenerReporteComunidad } from '../../services/adminApi';
import type { Comunidad, ReporteComunidad } from '../../services/adminApi';

interface ReporteComunidadPanelProps {
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function ReporteComunidadPanel({
  onSuccess,
  onError,
}: ReporteComunidadPanelProps) {
  const [comunidades, setComunidades] = useState<Comunidad[]>([]);
  const [comunidadId, setComunidadId] = useState('');
  const [reporte, setReporte] = useState<ReporteComunidad | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    let cancelado = false;
    listarComunidades()
      .then((coms) => {
        if (cancelado) return;
        setComunidades(coms);
        if (coms[0]?.id) {
          setComunidadId((prev) => prev || coms[0].id);
        }
      })
      .catch((err) => {
        if (!cancelado) {
          onError(err instanceof Error ? err.message : 'Error al cargar comunidades');
        }
      });

    return () => {
      cancelado = true;
    };
  }, [onError]);

  const handleConsultar = async (e: FormEvent) => {
    e.preventDefault();
    if (!comunidadId.trim()) return;
    setCargando(true);
    try {
      const data = await obtenerReporteComunidad(comunidadId);
      setReporte(data);
      onSuccess(`Reporte generado para ${data.comunidadNombre} (${data.totalAnalisis} análisis).`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al generar reporte');
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="card" style={{ marginTop: 20 }}>
      <div className="card-header">
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
          Reporte de Análisis por Comunidad
        </h2>
        <span className="badge-step">Reportes · Admin</span>
      </div>

      <form onSubmit={handleConsultar} className="form-grid" style={{ marginBottom: 16 }}>
        <div className="field">
          <label htmlFor="rep-comunidad">Comunidad</label>
          <select
            id="rep-comunidad"
            value={comunidadId}
            onChange={(e) => setComunidadId(e.target.value)}
            required
          >
            <option value="">Selecciona una comunidad</option>
            {comunidades.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} ({c.id})
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="rep-com-id">O ingresa UUID de comunidad</label>
          <input
            id="rep-com-id"
            value={comunidadId}
            onChange={(e) => setComunidadId(e.target.value)}
            placeholder="UUID de comunidad"
          />
        </div>

        <div className="field" style={{ justifyContent: 'flex-end' }}>
          <button type="submit" className="btn-primary" disabled={cargando}>
            {cargando ? 'Generando...' : 'Generar Reporte'}
          </button>
        </div>
      </form>

      {reporte && (
        <div className="form-stack">
          <div className="meta-box" style={{ marginTop: 0 }}>
            <strong style={{ color: '#0f172a' }}>
              {reporte.comunidadNombre} — {reporte.municipioNombre}
              {reporte.departamentoNombre ? ` (${reporte.departamentoNombre})` : ''}
            </strong>
            <div>
              <strong>Total de análisis:</strong> {reporte.totalAnalisis} ·{' '}
              <strong>Turbidez prom.:</strong>{' '}
              {reporte.resumen.turbidezPromedioNtu !== null
                ? `${reporte.resumen.turbidezPromedioNtu} NTU`
                : 'N/A'}{' '}
              · <strong>Caudal prom.:</strong>{' '}
              {reporte.resumen.caudalPromedioM3PorSegundo !== null
                ? `${reporte.resumen.caudalPromedioM3PorSegundo} m³/s`
                : 'N/A'}
            </div>
            <div>
              <strong>pH prom.:</strong> {reporte.resumen.phPromedio ?? 'N/A'} ·{' '}
              <strong>OD prom.:</strong>{' '}
              {reporte.resumen.oxigenoDisueltoPromedioMgL !== null
                ? `${reporte.resumen.oxigenoDisueltoPromedioMgL} mg/L`
                : 'N/A'}{' '}
              · <strong>Temp. prom.:</strong>{' '}
              {reporte.resumen.temperaturaPromedioCelsius !== null
                ? `${reporte.resumen.temperaturaPromedioCelsius} °C`
                : 'N/A'}
            </div>
          </div>

          {reporte.analisis.length === 0 ? (
            <p style={{ color: '#64748b', margin: 0 }}>
              No hay muestreos registrados para cuerpos de agua de esta comunidad.
            </p>
          ) : (
            reporte.analisis.map((item) => (
              <div key={item.muestreoId} className="meta-box" style={{ marginTop: 0 }}>
                <strong style={{ color: '#0f172a' }}>
                  {item.cuerpoAguaNombre} ({item.cuerpoAguaTipo}) ·{' '}
                  {new Date(item.fechaMuestreo).toLocaleString()}
                </strong>
                <div>
                  <strong>Turbidez:</strong> {item.turbidezNtu} NTU (
                  {item.clasificacionTurbidez.etiqueta}) · <strong>Caudal:</strong>{' '}
                  {item.caudalM3PorSegundo} m³/s · <strong>pH:</strong> {item.ph}
                </div>
                <div>
                  <strong>Oxígeno Disuelto:</strong> {item.oxigenoDisueltoMgL} mg/L ·{' '}
                  <strong>Temperatura:</strong> {item.temperaturaCelsius} °C ·{' '}
                  <strong>Publicado:</strong> {item.publicado ? 'Sí' : 'No'} ·{' '}
                  <strong>Evidencias:</strong> {item.totalEvidencias}
                </div>
                <div style={{ color: '#475569', marginTop: 4 }}>
                  {item.clasificacionTurbidez.descripcion}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}