import { ValidationError } from './errors';

/** Datos que el usuario envía para crear o actualizar un producto. */
export interface ProductData {
  nombre: string;
  descripcion: string;
  precio: number;
}

/**
 * Entidad Producto del almacén de motos (cascos, aceites, llantas, repuestos...).
 * El nombre de la clase y sus atributos están en español porque así lo pide la actividad.
 * Siempre se construye validada: no puede existir un Producto con datos inválidos.
 */
export class Producto {
  private constructor(
    /** null mientras el producto no se ha guardado en la base de datos. */
    readonly id: number | null,
    readonly nombre: string,
    readonly descripcion: string,
    readonly precio: number,
  ) {}

  /** Crea un producto nuevo (todavía sin id). */
  static create(data: ProductData): Producto {
    const clean = Producto.validate(data);
    return new Producto(null, clean.nombre, clean.descripcion, clean.precio);
  }

  /** Reconstruye un producto que ya existe en la base de datos. */
  static fromPersistence(id: number, data: ProductData): Producto {
    return new Producto(id, data.nombre, data.descripcion, data.precio);
  }

  /** Devuelve una copia del producto con los nuevos datos (conserva el id). */
  update(data: ProductData): Producto {
    const clean = Producto.validate(data);
    return new Producto(this.id, clean.nombre, clean.descripcion, clean.precio);
  }

  private static validate(data: ProductData): ProductData {
    const nombre = data.nombre.trim();
    const descripcion = data.descripcion.trim();

    if (nombre.length === 0) throw new ValidationError('El nombre es obligatorio');
    if (nombre.length > 120) throw new ValidationError('El nombre no puede superar 120 caracteres');
    if (descripcion.length === 0) throw new ValidationError('La descripción es obligatoria');
    if (descripcion.length > 500) throw new ValidationError('La descripción no puede superar 500 caracteres');
    if (!Number.isFinite(data.precio) || data.precio <= 0) {
      throw new ValidationError('El precio debe ser un número mayor que 0');
    }

    return { nombre, descripcion, precio: Math.round(data.precio * 100) / 100 };
  }
}
