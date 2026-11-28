export function puedeModificarOEliminarSalidaCampo(cantidadMuestreos: number): boolean {
  if (cantidadMuestreos < 0) {
    throw new Error('La cantidad de muestreos no puede ser negativa.');
  }

  return cantidadMuestreos === 0;
}

export function asegurarSalidaCampoModificable(cantidadMuestreos: number): void {
  if (!puedeModificarOEliminarSalidaCampo(cantidadMuestreos)) {
    throw new Error(
      'La salida de campo ya tiene muestreos registrados y no puede editarse ni eliminarse.'
    );
  }
}