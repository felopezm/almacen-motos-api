import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ProductNotFoundError, ValidationError } from '../../../domain/product/errors';

/**
 * Punto único donde cada error se convierte en una respuesta HTTP.
 * Formato: { error: { codigo, mensaje, detalles? } }
 */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        codigo: 'DATOS_INVALIDOS',
        mensaje: 'La petición tiene datos inválidos',
        detalles: err.issues.map((i) => ({ campo: i.path.join('.') || 'id', mensaje: i.message })),
      },
    });
    return;
  }

  if (err instanceof ValidationError) {
    res.status(400).json({ error: { codigo: 'DATOS_INVALIDOS', mensaje: err.message } });
    return;
  }

  if (err instanceof ProductNotFoundError) {
    res.status(404).json({ error: { codigo: 'PRODUCTO_NO_ENCONTRADO', mensaje: err.message } });
    return;
  }

  // JSON mal escrito en el body (lo detecta express.json)
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: { codigo: 'JSON_INVALIDO', mensaje: 'El cuerpo de la petición no es un JSON válido' } });
    return;
  }

  console.error(err);
  res.status(500).json({ error: { codigo: 'ERROR_INTERNO', mensaje: 'Ocurrió un error inesperado' } });
}

/** Respuesta para rutas que no existen. */
export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ error: { codigo: 'RUTA_NO_ENCONTRADA', mensaje: `No existe ${req.method} ${req.path}` } });
}
