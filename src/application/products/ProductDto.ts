import { Producto } from '../../domain/product/Producto';

/** Forma en que un producto sale de la aplicación hacia el cliente HTTP. */
export interface ProductDto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
}

export function toProductDto(product: Producto): ProductDto {
  return {
    id: product.id as number,
    nombre: product.nombre,
    descripcion: product.descripcion,
    precio: product.precio,
  };
}
