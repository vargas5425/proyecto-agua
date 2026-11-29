import { CuerpoDeAgua, Muestreo, TipoCuerpoAgua } from '../../domain/entities/modelos';
import {
  CuerpoDeAguaRepository,
  MuestreoRepository,
  UbicacionRepository,
} from '../../domain/repositories/repositorios';
import { clasificarTurbidezNtu, ClasificacionTurbidez } from '../../domain/rules/turbidez.rule';

export interface AnalisisComunidadItem {
  muestreoId: string;
  salidaCampoId: string;
  cuerpoAguaId: string;
  cuerpoAguaNombre: string;
  cuerpoAguaTipo: TipoCuerpoAgua;
  tecnicoId: string;
  fechaMuestreo: Date;
  turbidezNtu: number;
  clasificacionTurbidez: ClasificacionTurbidez;
  anchoMetros: number;
  profundidadMediaMetros: number;
  velocidadMediaMetrosPorSegundo: number;
  caudalM3PorSegundo: number;
  ph: number;
  oxigenoDisueltoMgL: number;
  temperaturaCelsius: number;
  publicado: boolean;
  totalEvidencias: number;
}

export interface ReporteComunidadResult {
  comunidadId: string;
  comunidadNombre: string;
  municipioId: string;
  municipioNombre: string;
  departamentoId: string;
  departamentoNombre: string;
  totalAnalisis: number;
  resumen: {
    turbidezPromedioNtu: number | null;
    caudalPromedioM3PorSegundo: number | null;
    phPromedio: number | null;
    oxigenoDisueltoPromedioMgL: number | null;
    temperaturaPromedioCelsius: number | null;
  };
  analisis: AnalisisComunidadItem[];
}

function promedio(valores: number[]): number | null {
  if (valores.length === 0) return null;
  const suma = valores.reduce((acc, n) => acc + n, 0);
  return Number((suma / valores.length).toFixed(2));
}

export class GenerarReporteComunidadUseCase {
  constructor(
    private readonly muestreoRepo: MuestreoRepository,
    private readonly cuerpoRepo: CuerpoDeAguaRepository,
    private readonly ubicacionRepo: UbicacionRepository
  ) {}

  async ejecutar(comunidadId: string): Promise<ReporteComunidadResult> {
    const idLimpio = comunidadId.trim();
    if (!idLimpio) {
      throw new Error('El ID de la comunidad es obligatorio para generar el reporte.');
    }

    const [comunidades, municipios, departamentos, cuerpos, muestreos] = await Promise.all([
      this.ubicacionRepo.listarComunidades(),
      this.ubicacionRepo.listarMunicipios(),
      this.ubicacionRepo.listarDepartamentos(),
      this.cuerpoRepo.listarTodos(),
      this.muestreoRepo.listarPorComunidad(idLimpio),
    ]);

    const comunidad = comunidades.find((c) => c.id === idLimpio);
    if (!comunidad) {
      throw new Error('La comunidad especificada no existe.');
    }

    const municipio = municipios.find((m) => m.id === comunidad.municipioId);
    const departamento = municipio
      ? departamentos.find((d) => d.id === municipio.departamentoId)
      : undefined;

    const cuerposPorId = new Map<string, CuerpoDeAgua>(cuerpos.map((c) => [c.id, c]));

    const analisis: AnalisisComunidadItem[] = muestreos.map((m: Muestreo) => {
      const cuerpo = cuerposPorId.get(m.cuerpoAguaId);
      return {
        muestreoId: m.id,
        salidaCampoId: m.salidaCampoId,
        cuerpoAguaId: m.cuerpoAguaId,
        cuerpoAguaNombre: cuerpo?.nombre ?? m.cuerpoAguaId,
        cuerpoAguaTipo: cuerpo?.tipo ?? 'RIO',
        tecnicoId: m.tecnicoId,
        fechaMuestreo: m.fechaMuestreo,
        turbidezNtu: m.turbidezNtu,
        clasificacionTurbidez: clasificarTurbidezNtu(m.turbidezNtu),
        anchoMetros: m.anchoMetros,
        profundidadMediaMetros: m.profundidadMediaMetros,
        velocidadMediaMetrosPorSegundo: m.velocidadMediaMetrosPorSegundo,
        caudalM3PorSegundo: m.caudalM3PorSegundo,
        ph: m.ph,
        oxigenoDisueltoMgL: m.oxigenoDisueltoMgL,
        temperaturaCelsius: m.temperaturaCelsius,
        publicado: m.publicado,
        totalEvidencias: m.galeria?.length ?? 0,
      };
    });

    return {
      comunidadId: comunidad.id,
      comunidadNombre: comunidad.nombre,
      municipioId: municipio?.id ?? comunidad.municipioId,
      municipioNombre: municipio?.nombre ?? comunidad.municipioId,
      departamentoId: departamento?.id ?? municipio?.departamentoId ?? '',
      departamentoNombre: departamento?.nombre ?? '',
      totalAnalisis: analisis.length,
      resumen: {
        turbidezPromedioNtu: promedio(analisis.map((a) => a.turbidezNtu)),
        caudalPromedioM3PorSegundo: promedio(analisis.map((a) => a.caudalM3PorSegundo)),
        phPromedio: promedio(analisis.map((a) => a.ph)),
        oxigenoDisueltoPromedioMgL: promedio(analisis.map((a) => a.oxigenoDisueltoMgL)),
        temperaturaPromedioCelsius: promedio(analisis.map((a) => a.temperaturaCelsius)),
      },
      analisis,
    };
  }
}