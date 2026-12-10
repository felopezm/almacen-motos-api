import { describe, expect, it } from 'vitest';
import { Handler, Mediator, Query } from '../../../src/application/mediator/Mediator';

class GreetQuery extends Query<string> {
  constructor(readonly name: string) {
    super();
  }
}

class GreetHandler implements Handler<GreetQuery, string> {
  async handle(query: GreetQuery) {
    return `Hola ${query.name}`;
  }
}

describe('Mediator', () => {
  it('envía el mensaje al handler registrado y devuelve su respuesta', async () => {
    const mediator = new Mediator();
    mediator.register(GreetQuery, new GreetHandler());

    await expect(mediator.send(new GreetQuery('motero'))).resolves.toBe('Hola motero');
  });

  it('falla si no hay handler registrado para el mensaje', async () => {
    const mediator = new Mediator();

    await expect(mediator.send(new GreetQuery('x'))).rejects.toThrow('No hay un handler registrado para GreetQuery');
  });
});
