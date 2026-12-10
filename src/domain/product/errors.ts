/** Se lanza cuando los datos de un producto no cumplen las reglas del negocio. */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/** Se lanza cuando se busca un producto que no existe en el almacén. */
export class ProductNotFoundError extends Error {
  constructor(id: number) {
    super(`No existe un producto con id ${id}`);
    this.name = 'ProductNotFoundError';
  }
}
