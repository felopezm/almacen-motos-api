import { ProductRepository } from '../domain/product/ProductRepository';
import { Mediator } from './mediator/Mediator';
import { CreateProductCommand, CreateProductHandler } from './products/commands/CreateProduct';
import { DeleteProductCommand, DeleteProductHandler } from './products/commands/DeleteProduct';
import { UpdateProductCommand, UpdateProductHandler } from './products/commands/UpdateProduct';
import { GetProductHandler, GetProductQuery } from './products/queries/GetProduct';
import { ListProductsHandler, ListProductsQuery } from './products/queries/ListProducts';

/** Crea el mediator y le asocia cada Command/Query con su Handler. */
export function createMediator(repository: ProductRepository): Mediator {
  const mediator = new Mediator();

  // Commands (escriben)
  mediator.register(CreateProductCommand, new CreateProductHandler(repository));
  mediator.register(UpdateProductCommand, new UpdateProductHandler(repository));
  mediator.register(DeleteProductCommand, new DeleteProductHandler(repository));

  // Queries (leen)
  mediator.register(ListProductsQuery, new ListProductsHandler(repository));
  mediator.register(GetProductQuery, new GetProductHandler(repository));

  return mediator;
}
