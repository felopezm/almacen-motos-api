import { ProductNotFoundError } from '../../../domain/product/errors';
import { ProductData } from '../../../domain/product/Producto';
import { ProductRepository } from '../../../domain/product/ProductRepository';
import { Command, Handler } from '../../mediator/Mediator';
import { ProductDto, toProductDto } from '../ProductDto';

export class UpdateProductCommand extends Command<ProductDto> {
  constructor(
    readonly id: number,
    readonly data: ProductData,
  ) {
    super();
  }
}

export class UpdateProductHandler implements Handler<UpdateProductCommand, ProductDto> {
  constructor(private readonly repository: ProductRepository) {}

  async handle({ id, data }: UpdateProductCommand): Promise<ProductDto> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new ProductNotFoundError(id);

    const updated = await this.repository.update(existing.update(data));
    return toProductDto(updated);
  }
}
