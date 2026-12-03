import { FILES_API_URL } from './api-client';
import type { ArchivoSubido } from './types';

export async function subirArchivosMultimedia(archivos: FileList): Promise<ArchivoSubido[]> {
  const formData = new FormData();
  Array.from(archivos).forEach((file) => {
    formData.append('archivos', file);
  });

  const res = await fetch(`${FILES_API_URL}/api/archivos/subir`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Error al subir archivos multimedia.');
  }
  return data.archivos;
}