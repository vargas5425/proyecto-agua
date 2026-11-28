import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { randomUUID } from 'crypto';
import { clasificarMimeType } from './domain/archivo.rule';

export function createApp() {
  const app = express();
  const uploadsDir = process.env.UPLOADS_DIR || path.resolve(process.cwd(), 'uploads');

  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  app.use(cors());
  app.use(express.json());

  // Servir archivos estáticos almacenados en el volumen
  app.use('/archivos', express.static(uploadsDir));

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${randomUUID()}${ext}`);
    },
  });

  const upload = multer({
    storage,
    limits: {
      fileSize: 50 * 1024 * 1024, // 50 MB máximo por archivo
    },
    fileFilter: (_req, file, cb) => {
      try {
        clasificarMimeType(file.mimetype);
        cb(null, true);
      } catch (error) {
        cb(error as Error);
      }
    },
  });

  app.get('/health', (_req, res) => {
    res.status(200).json({
      service: 'servicio-archivos',
      status: 'ok',
    });
  });

  // Subir uno o varios archivos (fotos y videos)
  app.post(
    '/api/archivos/subir',
    upload.array('archivos', 10),
    (req: Request, res: Response) => {
      const archivos = req.files as Express.Multer.File[] | undefined;

      if (!archivos || archivos.length === 0) {
        res.status(400).json({ error: 'Debe adjuntar al menos un archivo en el campo "archivos".' });
        return;
      }

      const publicBaseUrl = process.env.PUBLIC_FILES_URL || '';

      const resultado = archivos.map((file) => ({
        id: path.parse(file.filename).name,
        nombreOriginal: file.originalname,
        nombreGuardado: file.filename,
        tipo: clasificarMimeType(file.mimetype),
        mimeType: file.mimetype,
        tamanoBytes: file.size,
        url: `${publicBaseUrl}/archivos/${file.filename}`,
      }));

      res.status(201).json({ archivos: resultado });
    }
  );

  // Eliminar un archivo del volumen por nombre de archivo
  app.delete('/api/archivos/:nombreArchivo', (req: Request, res: Response) => {
    const nombreSeguro = path.basename(String(req.params.nombreArchivo));
    const rutaArchivo = path.join(uploadsDir, nombreSeguro);

    if (!fs.existsSync(rutaArchivo)) {
      res.status(404).json({ error: 'Archivo no encontrado.' });
      return;
    }

    fs.unlinkSync(rutaArchivo);
    res.status(204).send();
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof Error) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: 'Error interno en servicio-archivos.' });
  });

  return app;
}