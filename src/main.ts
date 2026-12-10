import { createMediator } from './application/registerHandlers';
import { env } from './infrastructure/config/env';
import { createPrismaClient } from './infrastructure/persistence/prisma/prismaClient';
import { PrismaProductRepository } from './infrastructure/persistence/prisma/PrismaProductRepository';
import { createApp } from './presentation/http/app';

// Composition root: aquí se conectan las capas.
// Infraestructura (Prisma) -> Aplicación (mediator + handlers) -> Presentación (Express)
const prisma = createPrismaClient(env.DATABASE_URL);
const repository = new PrismaProductRepository(prisma);
const mediator = createMediator(repository);
const app = createApp(mediator, env.API_KEY);

app.listen(env.PORT, () => {
  console.log(`🏍️  Almacén de motos API en http://localhost:${env.PORT}`);
  console.log(`📄 Swagger en http://localhost:${env.PORT}/docs`);
});
