import { z } from 'zod';

/** Forma del cuerpo JSON para crear o actualizar un producto. */
export const productBodySchema = z.object({
  nombre: z.string({ error: 'nombre debe ser texto' }),
  descripcion: z.string({ error: 'descripcion debe ser texto' }),
  precio: z.number({ error: 'precio debe ser un número' }),
});

/** El id de la URL debe ser un entero positivo. */
export const idSchema = z.coerce.number().int().positive({ error: 'id debe ser un entero positivo' });
