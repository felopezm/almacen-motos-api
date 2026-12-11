import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { parse } from 'yaml';
import { Mediator } from '../../application/mediator/Mediator';
import { ProductController } from './controllers/ProductController';
import { requireApiKey } from './middlewares/apiKey';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';
import { productsRouter } from './routes/products.routes';

/** Arma la aplicación Express. Recibe sus dependencias para poder probarla sin base de datos. */
export function createApp(mediator: Mediator, apiKey: string) {
  const app = express();

  app.use(helmet());
  app.use(express.json({ limit: '100kb' }));

  // Rutas públicas
  app.get('/health', (_req, res) => {
    res.json({ estado: 'ok' });
  });
  const openapi = parse(readFileSync(resolve(process.cwd(), 'docs/openapi.yaml'), 'utf8'));
  // Estáticos de Swagger UI servidos explícitamente para que Vercel los incluya en la función.
  const swaggerAssets = join(process.cwd(), 'node_modules', 'swagger-ui-dist');
  app.use('/docs', express.static(swaggerAssets, { index: false }), swaggerUi.serve, swaggerUi.setup(openapi));

  // Rutas protegidas con API key
  app.use('/api/productos', requireApiKey(apiKey), productsRouter(new ProductController(mediator)));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
