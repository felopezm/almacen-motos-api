import { ProductRepository } from '../../../domain/product/ProductRepository';
import { Handler, Query } from '../../mediator/Mediator';
import { ProductDto, toProductDto } from '../ProductDto';

export class ListProductsQuery extends Query<ProductDto[]> {}

export class ListProductsHandler implements Handler<ListProductsQuery, ProductDto[]> {
  constructor(private readonly repository: ProductRepository) {}

  async handle(): Promise<ProductDto[]> {
    const products = await this.repository.findAll();
    return products.map(toProductDto);
  }
}
