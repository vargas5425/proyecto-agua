export interface ParametrosInvestigacionInput {
  ph: number;
  oxigenoDisueltoMgL: number;
  temperaturaCelsius: number;
}

export function validarParametrosInvestigacion(input: ParametrosInvestigacionInput): void {
  const { ph, oxigenoDisueltoMgL, temperaturaCelsius } = input;

  if (ph < 0 || ph > 14 || Number.isNaN(ph)) {
    throw new Error('El pH debe estar dentro del rango válido de 0 a 14.');
  }

  if (oxigenoDisueltoMgL < 0 || Number.isNaN(oxigenoDisueltoMgL)) {
    throw new Error('El oxígeno disuelto no puede ser negativo.');
  }

  if (temperaturaCelsius < -10 || temperaturaCelsius > 60 || Number.isNaN(temperaturaCelsius)) {
    throw new Error('La temperatura del agua está fuera del rango esperado (-10 °C a 60 °C).');
  }
}