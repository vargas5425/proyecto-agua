import { describe, expect, it } from 'vitest';
import { clasificarMimeType } from '../src/domain/archivo.rule';

describe('Validación de medios en servicio-archivos', () => {
  it('clasifica imágenes y videos permitidos', () => {
    expect(clasificarMimeType('image/jpeg')).toBe('IMAGEN');
    expect(clasificarMimeType('image/png')).toBe('IMAGEN');
    expect(clasificarMimeType('video/mp4')).toBe('VIDEO');
  });

  it('rechaza formatos no soportados como ejecutables o PDFs', () => {
    expect(() => clasificarMimeType('application/pdf')).toThrow();
    expect(() => clasificarMimeType('application/x-msdownload')).toThrow();
  });
});