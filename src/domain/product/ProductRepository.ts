import { Producto } from './Producto';

/**
 * Puerto (interfaz) de persistencia.
 * El dominio solo conoce este contrato; la infraestructura (Prisma) lo implementa.
 */
export interface ProductRepository {
  findAll(): Promise<Producto[]>;
  findById(id: number): Promise<Producto | null>;
  create(product: Producto): Promise<Producto>;
  update(product: Producto): Promise<Producto>;
  delete(id: number): Promise<void>;
}
