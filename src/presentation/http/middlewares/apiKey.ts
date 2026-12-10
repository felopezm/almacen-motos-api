import { createHash, timingSafeEqual } from 'node:crypto';
import { NextFunction, Request, Response } from 'express';

/**
 * Autenticación por API key: el cliente debe enviar el header "x-api-key".
 * Se compara con timingSafeEqual para no filtrar información por tiempos de respuesta.
 */
export function requireApiKey(validApiKey: string) {
  const expected = hash(validApiKey);

  return (req: Request, res: Response, next: NextFunction) => {
    const received = req.header('x-api-key');

    if (!received || !timingSafeEqual(hash(received), expected)) {
      res.status(401).json({ error: { codigo: 'NO_AUTORIZADO', mensaje: 'API key ausente o inválida' } });
      return;
    }
    next();
  };
}

/** SHA-256 deja ambas claves del mismo largo, requisito de timingSafeEqual. */
function hash(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}
