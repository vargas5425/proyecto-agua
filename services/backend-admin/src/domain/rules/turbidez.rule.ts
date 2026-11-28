export type CategoriaTurbidez =
  | 'MUY_CLARA'
  | 'CLARA_CONSUMO'
  | 'LIGERAMENTE_TURBIA'
  | 'TURBIA'
  | 'MUY_TURBIA';

export interface ClasificacionTurbidez {
  categoria: CategoriaTurbidez;
  etiqueta: string;
  descripcion: string;
}

export function clasificarTurbidezNtu(ntu: number): ClasificacionTurbidez {
  if (ntu < 0 || Number.isNaN(ntu)) {
    throw new Error('La turbidez en NTU no puede ser negativa.');
  }

  if (ntu < 1) {
    return {
      categoria: 'MUY_CLARA',
      etiqueta: 'NTU < 1',
      descripcion:
        'Agua muy clara, casi cristalina. Típica de agua de manantial o de un lago muy limpio.',
    };
  }

  if (ntu <= 5) {
    return {
      categoria: 'CLARA_CONSUMO',
      etiqueta: '1 - 5 NTU',
      descripcion:
        'Agua clara, ideal para consumo humano. Estándar de calidad para agua potable en muchos países.',
    };
  }

  if (ntu <= 10) {
    return {
      categoria: 'LIGERAMENTE_TURBIA',
      etiqueta: '5 - 10 NTU',
      descripcion:
        'Agua ligeramente turbia. Puede ser aceptable para consumo humano, pero puede tener un ligero sabor o olor.',
    };
  }

  if (ntu <= 50) {
    return {
      categoria: 'TURBIA',
      etiqueta: '10 - 50 NTU',
      descripcion:
        'Agua turbia. No es recomendable para consumo humano directo, ya que puede contener sedimentos y contaminantes.',
    };
  }

  return {
    categoria: 'MUY_TURBIA',
    etiqueta: '> 50 NTU',
    descripcion:
      'Agua muy turbia. No es apta para consumo humano ni para muchos usos industriales.',
  };
}