import { ProductData, Producto } from '../../../domain/product/Producto';
import { ProductRepository } from '../../../domain/product/ProductRepository';
import { Command, Handler } from '../../mediator/Mediator';
import { ProductDto, toProductDto } from '../ProductDto';

export class CreateProductCommand extends Command<ProductDto> {
  constructor(readonly data: ProductData) {
    super();
  }
}

export class CreateProductHandler implements Handler<CreateProductCommand, ProductDto> {
  constructor(private readonly repository: ProductRepository) {}

  async handle({ data }: CreateProductCommand): Promise<ProductDto> {
    const product = Producto.create(data);
    const saved = await this.repository.create(product);
    return toProductDto(saved);
  }
}
