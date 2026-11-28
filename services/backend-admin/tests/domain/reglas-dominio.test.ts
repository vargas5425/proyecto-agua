import { describe, expect, it } from 'vitest';
import { calcularCaudal } from '../../src/domain/rules/caudal.rule';
import { clasificarTurbidezNtu } from '../../src/domain/rules/turbidez.rule';
import { validarParametrosInvestigacion } from '../../src/domain/rules/parametros-agua.rule';
import {
  asegurarSalidaCampoModificable,
  puedeModificarOEliminarSalidaCampo,
} from '../../src/domain/rules/salida-campo.rule';

describe('Reglas de dominio - Calidad de Agua', () => {
  it('calcula correctamente el caudal según el ejemplo del documento (6 m3/s)', () => {
    const resultado = calcularCaudal({
      anchoMetros: 5,
      profundidadMediaMetros: 1.5,
      velocidadMediaMetrosPorSegundo: 0.8,
    });

    expect(resultado.areaSeccionM2).toBe(7.5);
    expect(resultado.caudalM3PorSegundo).toBe(6);
  });

  it('lanza error si algún dato de caudal es cero o negativo', () => {
    expect(() =>
      calcularCaudal({
        anchoMetros: 0,
        profundidadMediaMetros: 1.5,
        velocidadMediaMetrosPorSegundo: 0.8,
      })
    ).toThrow();
  });

  it('clasifica correctamente los rangos de turbidez NTU', () => {
    expect(clasificarTurbidezNtu(0.5).categoria).toBe('MUY_CLARA');
    expect(clasificarTurbidezNtu(3).categoria).toBe('CLARA_CONSUMO');
    expect(clasificarTurbidezNtu(7.5).categoria).toBe('LIGERAMENTE_TURBIA');
    expect(clasificarTurbidezNtu(25).categoria).toBe('TURBIA');
    expect(clasificarTurbidezNtu(80).categoria).toBe('MUY_TURBIA');
  });

  it('valida parámetros obligatorios de investigación (pH, oxígeno disuelto, temperatura)', () => {
    expect(() =>
      validarParametrosInvestigacion({
        ph: 7.2,
        oxigenoDisueltoMgL: 8.1,
        temperaturaCelsius: 21.5,
      })
    ).not.toThrow();

    expect(() =>
      validarParametrosInvestigacion({
        ph: 15,
        oxigenoDisueltoMgL: 8.1,
        temperaturaCelsius: 21.5,
      })
    ).toThrow();
  });

  it('bloquea la edición o eliminación de una salida de campo cuando tiene muestreos', () => {
    expect(puedeModificarOEliminarSalidaCampo(0)).toBe(true);
    expect(puedeModificarOEliminarSalidaCampo(2)).toBe(false);
    expect(() => asegurarSalidaCampoModificable(1)).toThrow();
  });
});