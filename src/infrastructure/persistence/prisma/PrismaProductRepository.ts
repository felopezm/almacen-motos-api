import { Producto } from '../../../domain/product/Producto';
import { ProductRepository } from '../../../domain/product/ProductRepository';
import { PrismaClient } from './generated/client';

type ProductRow = { id: number; nombre: string; descripcion: string; precio: { toNumber(): number } };

export class PrismaProductRepository implements ProductRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(): Promise<Producto[]> {
    const rows = await this.prisma.producto.findMany({ orderBy: { id: 'asc' } });
    return rows.map(toEntity);
  }

  async findById(id: number): Promise<Producto | null> {
    const row = await this.prisma.producto.findUnique({ where: { id } });
    return row ? toEntity(row) : null;
  }

  async create(product: Producto): Promise<Producto> {
    const row = await this.prisma.producto.create({
      data: { nombre: product.nombre, descripcion: product.descripcion, precio: product.precio },
    });
    return toEntity(row);
  }

  async update(product: Producto): Promise<Producto> {
    const row = await this.prisma.producto.update({
      where: { id: product.id as number },
      data: { nombre: product.nombre, descripcion: product.descripcion, precio: product.precio },
    });
    return toEntity(row);
  }

  async delete(id: number): Promise<void> {
    await this.prisma.producto.delete({ where: { id } });
  }
}

function toEntity(row: ProductRow): Producto {
  return Producto.fromPersistence(row.id, {
    nombre: row.nombre,
    descripcion: row.descripcion,
    precio: row.precio.toNumber(),
  });
}
