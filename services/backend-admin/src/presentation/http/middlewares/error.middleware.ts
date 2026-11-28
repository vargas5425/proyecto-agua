import { NextFunction, Request, Response } from 'express';

export function manejarErrores(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof Error) {
    res.status(400).json({ error: err.message });
    return;
  }

  res.status(500).json({ error: 'Error interno del servidor.' });
}