import { env } from '../src/infrastructure/config/env';
import { createPrismaClient } from '../src/infrastructure/persistence/prisma/prismaClient';

// Datos de ejemplo del almacén de motos. Ejecutar con: npm run db:seed
const sampleProducts = [
  { nombre: 'Casco integral LS2 Rapid', descripcion: 'Casco certificado DOT, talla M, color negro mate', precio: 389900 },
  { nombre: 'Aceite Motul 5100 10W-40', descripcion: 'Aceite semisintético 4T para motor, botella de 1 litro', precio: 48500 },
  { nombre: 'Llanta Michelin Pilot Street 2', descripcion: 'Llanta trasera 130/70-17 para motos de calle', precio: 295000 },
  { nombre: 'Kit de arrastre Yamaha FZ 2.0', descripcion: 'Cadena, piñón y corona originales', precio: 215000 },
  { nombre: 'Pastillas de freno Brembo', descripcion: 'Pastillas delanteras de compuesto orgánico', precio: 87000 },
];

async function main() {
  const prisma = createPrismaClient(env.DATABASE_URL);
  const existingCount = await prisma.producto.count();
  if (existingCount > 0) {
    console.log(`La tabla ya tiene ${existingCount} productos, no se insertan datos de ejemplo.`);
  } else {
    await prisma.producto.createMany({ data: sampleProducts });
    console.log(`Se insertaron ${sampleProducts.length} productos de ejemplo.`);
  }
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
