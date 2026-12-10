import { describe, expect, it } from 'vitest';
import { ValidationError } from '../../../src/domain/product/errors';
import { Producto } from '../../../src/domain/product/Producto';

const helmetData = { nombre: 'Casco integral LS2', descripcion: 'Talla M, negro mate', precio: 389900 };

describe('Producto', () => {
  it('crea un producto válido sin id y limpia espacios', () => {
    const product = Producto.create({ ...helmetData, nombre: '  Casco integral LS2  ' });

    expect(product.id).toBeNull();
    expect(product.nombre).toBe('Casco integral LS2');
    expect(product.precio).toBe(389900);
  });

  it('redondea el precio a 2 decimales', () => {
    expect(Producto.create({ ...helmetData, precio: 48500.456 }).precio).toBe(48500.46);
  });

  it.each([
    [{ ...helmetData, nombre: '   ' }, 'El nombre es obligatorio'],
    [{ ...helmetData, nombre: 'x'.repeat(121) }, 'El nombre no puede superar 120 caracteres'],
    [{ ...helmetData, descripcion: '' }, 'La descripción es obligatoria'],
    [{ ...helmetData, descripcion: 'x'.repeat(501) }, 'La descripción no puede superar 500 caracteres'],
    [{ ...helmetData, precio: 0 }, 'El precio debe ser un número mayor que 0'],
    [{ ...helmetData, precio: -10 }, 'El precio debe ser un número mayor que 0'],
    [{ ...helmetData, precio: Number.NaN }, 'El precio debe ser un número mayor que 0'],
  ])('rechaza datos inválidos: %j', (data, message) => {
    expect(() => Producto.create(data)).toThrow(new ValidationError(message));
  });

  it('update conserva el id y valida los nuevos datos', () => {
    const existing = Producto.fromPersistence(7, helmetData);

    const updated = existing.update({ ...helmetData, precio: 359900 });

    expect(updated.id).toBe(7);
    expect(updated.precio).toBe(359900);
    expect(() => existing.update({ ...helmetData, precio: -1 })).toThrow(ValidationError);
  });
});
