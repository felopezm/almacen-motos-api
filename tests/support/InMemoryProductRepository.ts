import { Producto } from '../../src/domain/product/Producto';
import { ProductRepository } from '../../src/domain/product/ProductRepository';

/** Repositorio falso en memoria: permite probar sin base de datos. */
export class InMemoryProductRepository implements ProductRepository {
  private products = new Map<number, Producto>();
  private nextId = 1;

  async findAll(): Promise<Producto[]> {
    return [...this.products.values()];
  }

  async findById(id: number): Promise<Producto | null> {
    return this.products.get(id) ?? null;
  }

  async create(product: Producto): Promise<Producto> {
    const saved = Producto.fromPersistence(this.nextId++, product);
    this.products.set(saved.id as number, saved);
    return saved;
  }

  async update(product: Producto): Promise<Producto> {
    this.products.set(product.id as number, product);
    return product;
  }

  async delete(id: number): Promise<void> {
    this.products.delete(id);
  }
}
