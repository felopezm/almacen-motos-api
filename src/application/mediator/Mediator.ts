/**
 * Mediator mínimo para CQRS.
 * El controlador no conoce a los handlers: solo envía un Command o una Query
 * y el mediator busca el handler registrado para ese tipo de mensaje.
 */

/** Mensaje que espera una respuesta de tipo TResponse. */
export abstract class Request<TResponse> {
  /** Solo sirve para que TypeScript sepa qué devuelve el mensaje. */
  declare readonly __response?: TResponse;
}

/** Operación que modifica datos (crear, actualizar, eliminar). */
export abstract class Command<TResponse = void> extends Request<TResponse> {}

/** Operación que solo lee datos. */
export abstract class Query<TResponse> extends Request<TResponse> {}

/** Clase que sabe resolver un tipo de mensaje. */
export interface Handler<TRequest extends Request<TResponse>, TResponse> {
  handle(request: TRequest): Promise<TResponse>;
}

type RequestClass<TRequest> = new (...args: never[]) => TRequest;

export class Mediator {
  private readonly handlers = new Map<Function, Handler<any, any>>();

  register<TRequest extends Request<TResponse>, TResponse>(
    type: RequestClass<TRequest>,
    handler: Handler<TRequest, TResponse>,
  ): void {
    this.handlers.set(type, handler);
  }

  async send<TResponse>(request: Request<TResponse>): Promise<TResponse> {
    const handler = this.handlers.get(request.constructor);
    if (!handler) {
      throw new Error(`No hay un handler registrado para ${request.constructor.name}`);
    }
    return handler.handle(request);
  }
}
