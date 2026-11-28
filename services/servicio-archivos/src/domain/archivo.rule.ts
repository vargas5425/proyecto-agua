export type TipoMedio = 'IMAGEN' | 'VIDEO';

const MIMES_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'];
const MIMES_VIDEO = ['video/mp4', 'video/webm', 'video/quicktime'];

export function clasificarMimeType(mimeType: string): TipoMedio {
  if (MIMES_IMAGEN.includes(mimeType)) {
    return 'IMAGEN';
  }
  if (MIMES_VIDEO.includes(mimeType)) {
    return 'VIDEO';
  }
  throw new Error(
    `Formato de archivo no permitido (${mimeType}). Solo se aceptan imágenes (JPG, PNG, WEBP) y videos (MP4, WEBM, MOV).`
  );
}