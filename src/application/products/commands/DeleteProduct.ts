import { ProductNotFoundError } from '../../../domain/product/errors';
import { ProductRepository } from '../../../domain/product/ProductRepository';
import { Command, Handler } from '../../mediator/Mediator';

export class DeleteProductCommand extends Command<void> {
  constructor(readonly id: number) {
    super();
  }
}

export class DeleteProductHandler implements Handler<DeleteProductCommand, void> {
  constructor(private readonly repository: ProductRepository) {}

  async handle({ id }: DeleteProductCommand): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new ProductNotFoundError(id);

    await this.repository.delete(id);
  }
}
