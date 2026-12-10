import { beforeEach, describe, expect, it } from 'vitest';
import { CreateProductCommand, CreateProductHandler } from '../../../src/application/products/commands/CreateProduct';
import { DeleteProductCommand, DeleteProductHandler } from '../../../src/application/products/commands/DeleteProduct';
import { UpdateProductCommand, UpdateProductHandler } from '../../../src/application/products/commands/UpdateProduct';
import { GetProductHandler, GetProductQuery } from '../../../src/application/products/queries/GetProduct';
import { ListProductsHandler } from '../../../src/application/products/queries/ListProducts';
import { ProductNotFoundError, ValidationError } from '../../../src/domain/product/errors';
import { InMemoryProductRepository } from '../../support/InMemoryProductRepository';

const oil = { nombre: 'Aceite Motul 5100 10W-40', descripcion: 'Semisintético 4T, 1 litro', precio: 48500 };
const tire = { nombre: 'Llanta Michelin Pilot Street 2', descripcion: 'Trasera 130/70-17', precio: 295000 };

describe('Handlers de productos', () => {
  let repository: InMemoryProductRepository;

  beforeEach(() => {
    repository = new InMemoryProductRepository();
  });

  const create = (data = oil) => new CreateProductHandler(repository).handle(new CreateProductCommand(data));

  describe('CreateProduct', () => {
    it('guarda el producto y devuelve el DTO con id', async () => {
      await expect(create()).resolves.toEqual({ id: 1, ...oil });
      expect(await repository.findAll()).toHaveLength(1);
    });

    it('no guarda nada si los datos son inválidos', async () => {
      await expect(create({ ...oil, precio: 0 })).rejects.toThrow(ValidationError);
      expect(await repository.findAll()).toHaveLength(0);
    });
  });

  describe('ListProducts', () => {
    it('devuelve todos los productos', async () => {
      await create(oil);
      await create(tire);

      const products = await new ListProductsHandler(repository).handle();

      expect(products.map((p) => p.nombre)).toEqual([oil.nombre, tire.nombre]);
    });
  });

  describe('GetProduct', () => {
    it('devuelve el producto por id', async () => {
      const { id } = await create();
      await expect(new GetProductHandler(repository).handle(new GetProductQuery(id))).resolves.toEqual({ id, ...oil });
    });

    it('lanza ProductNotFoundError si no existe', async () => {
      await expect(new GetProductHandler(repository).handle(new GetProductQuery(99))).rejects.toThrow(ProductNotFoundError);
    });
  });

  describe('UpdateProduct', () => {
    it('reemplaza los datos y conserva el id', async () => {
      const { id } = await create();

      const updated = await new UpdateProductHandler(repository).handle(new UpdateProductCommand(id, tire));

      expect(updated).toEqual({ id, ...tire });
    });

    it('lanza ProductNotFoundError si no existe', async () => {
      await expect(new UpdateProductHandler(repository).handle(new UpdateProductCommand(99, tire))).rejects.toThrow(ProductNotFoundError);
    });
  });

  describe('DeleteProduct', () => {
    it('elimina el producto', async () => {
      const { id } = await create();

      await new DeleteProductHandler(repository).handle(new DeleteProductCommand(id));

      expect(await repository.findById(id)).toBeNull();
    });

    it('lanza ProductNotFoundError si no existe', async () => {
      await expect(new DeleteProductHandler(repository).handle(new DeleteProductCommand(99))).rejects.toThrow(ProductNotFoundError);
    });
  });
});
