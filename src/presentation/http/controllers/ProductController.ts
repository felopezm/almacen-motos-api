import { Request, Response } from 'express';
import { Mediator } from '../../../application/mediator/Mediator';
import { CreateProductCommand } from '../../../application/products/commands/CreateProduct';
import { DeleteProductCommand } from '../../../application/products/commands/DeleteProduct';
import { UpdateProductCommand } from '../../../application/products/commands/UpdateProduct';
import { GetProductQuery } from '../../../application/products/queries/GetProduct';
import { ListProductsQuery } from '../../../application/products/queries/ListProducts';
import { idSchema, productBodySchema } from '../validation';

/**
 * Traduce HTTP <-> mediator. No tiene lógica de negocio:
 * valida la forma de la petición, envía un Command/Query y responde.
 * Los errores llegan solos al errorHandler (Express 5 captura los async).
 */
export class ProductController {
  constructor(private readonly mediator: Mediator) {}

  list = async (_req: Request, res: Response) => {
    const products = await this.mediator.send(new ListProductsQuery());
    res.status(200).json(products);
  };

  getById = async (req: Request, res: Response) => {
    const id = idSchema.parse(req.params.id);
    const product = await this.mediator.send(new GetProductQuery(id));
    res.status(200).json(product);
  };

  create = async (req: Request, res: Response) => {
    const data = productBodySchema.parse(req.body);
    const product = await this.mediator.send(new CreateProductCommand(data));
    res.status(201).location(`/api/productos/${product.id}`).json(product);
  };

  update = async (req: Request, res: Response) => {
    const id = idSchema.parse(req.params.id);
    const data = productBodySchema.parse(req.body);
    const product = await this.mediator.send(new UpdateProductCommand(id, data));
    res.status(200).json(product);
  };

  delete = async (req: Request, res: Response) => {
    const id = idSchema.parse(req.params.id);
    await this.mediator.send(new DeleteProductCommand(id));
    res.status(204).send();
  };
}
