export interface DatosCaudalInput {
  anchoMetros: number;
  profundidadMediaMetros: number;
  velocidadMediaMetrosPorSegundo: number;
}

export interface ResultadoCaudal {
  areaSeccionM2: number;
  caudalM3PorSegundo: number;
}

export function calcularCaudal(input: DatosCaudalInput): ResultadoCaudal {
  const { anchoMetros, profundidadMediaMetros, velocidadMediaMetrosPorSegundo } = input;

  if (
    anchoMetros <= 0 ||
    profundidadMediaMetros <= 0 ||
    velocidadMediaMetrosPorSegundo <= 0
  ) {
    throw new Error(
      'El ancho, la profundidad media y la velocidad media deben ser mayores a cero.'
    );
  }

  const areaSeccionM2 = Number((anchoMetros * profundidadMediaMetros).toFixed(4));
  const caudalM3PorSegundo = Number((areaSeccionM2 * velocidadMediaMetrosPorSegundo).toFixed(4));

  return {
    areaSeccionM2,
    caudalM3PorSegundo,
  };
}