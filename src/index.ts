import type { Express } from 'express';
import { createMediator } from './application/registerHandlers';
import { env } from './infrastructure/config/env';
import { createPrismaClient } from './infrastructure/persistence/prisma/prismaClient';
import { PrismaProductRepository } from './infrastructure/persistence/prisma/PrismaProductRepository';
import { createApp } from './presentation/http/app';

// Entrypoint para Vercel (serverless): exporta la app sin llamar a listen().
// Para desarrollo local se sigue usando src/main.ts.
const prisma = createPrismaClient(env.DATABASE_URL);
const repository = new PrismaProductRepository(prisma);
const mediator = createMediator(repository);
const app: Express = createApp(mediator, env.API_KEY);

export default app;
