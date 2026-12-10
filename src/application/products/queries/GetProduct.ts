import { ProductNotFoundError } from '../../../domain/product/errors';
import { ProductRepository } from '../../../domain/product/ProductRepository';
import { Handler, Query } from '../../mediator/Mediator';
import { ProductDto, toProductDto } from '../ProductDto';

export class GetProductQuery extends Query<ProductDto> {
  constructor(readonly id: number) {
    super();
  }
}

export class GetProductHandler implements Handler<GetProductQuery, ProductDto> {
  constructor(private readonly repository: ProductRepository) {}

  async handle({ id }: GetProductQuery): Promise<ProductDto> {
    const product = await this.repository.findById(id);
    if (!product) throw new ProductNotFoundError(id);
    return toProductDto(product);
  }
}
