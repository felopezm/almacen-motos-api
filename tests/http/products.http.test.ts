import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createMediator } from '../../src/application/registerHandlers';
import { createApp } from '../../src/presentation/http/app';
import { InMemoryProductRepository } from '../support/InMemoryProductRepository';

const API_KEY = 'clave-de-prueba';
const helmetData = { nombre: 'Casco integral LS2 Rapid', descripcion: 'Talla M, negro mate', precio: 389900 };

describe('API /api/productos', () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    app = createApp(createMediator(new InMemoryProductRepository()), API_KEY);
  });

  const api = () => ({
    get: (url: string) => request(app).get(url).set('x-api-key', API_KEY),
    post: (url: string) => request(app).post(url).set('x-api-key', API_KEY),
    put: (url: string) => request(app).put(url).set('x-api-key', API_KEY),
    delete: (url: string) => request(app).delete(url).set('x-api-key', API_KEY),
  });

  describe('autenticación', () => {
    it('responde 401 sin API key', async () => {
      const res = await request(app).get('/api/productos');
      expect(res.status).toBe(401);
      expect(res.body.error.codigo).toBe('NO_AUTORIZADO');
    });

    it('responde 401 con API key incorrecta', async () => {
      const res = await request(app).get('/api/productos').set('x-api-key', 'otra');
      expect(res.status).toBe(401);
    });

    it('/health es público', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ estado: 'ok' });
    });
  });

  it('flujo CRUD completo: POST, GET, PUT, DELETE', async () => {
    const created = await api().post('/api/productos').send(helmetData);
    expect(created.status).toBe(201);
    expect(created.headers.location).toBe('/api/productos/1');
    expect(created.body).toEqual({ id: 1, ...helmetData });

    const list = await api().get('/api/productos');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const one = await api().get('/api/productos/1');
    expect(one.status).toBe(200);
    expect(one.body.nombre).toBe(helmetData.nombre);

    const updated = await api().put('/api/productos/1').send({ ...helmetData, precio: 359900 });
    expect(updated.status).toBe(200);
    expect(updated.body.precio).toBe(359900);

    const deleted = await api().delete('/api/productos/1');
    expect(deleted.status).toBe(204);

    const gone = await api().get('/api/productos/1');
    expect(gone.status).toBe(404);
    expect(gone.body.error.codigo).toBe('PRODUCTO_NO_ENCONTRADO');
  });

  describe('manejo de errores', () => {
    it('400 si falta un campo o tiene tipo incorrecto', async () => {
      const res = await api().post('/api/productos').send({ nombre: 'Casco', precio: '100' });
      expect(res.status).toBe(400);
      expect(res.body.error.codigo).toBe('DATOS_INVALIDOS');
      expect(res.body.error.detalles.map((d: { campo: string }) => d.campo)).toEqual(['descripcion', 'precio']);
    });

    it('400 si se rompe una regla del dominio (precio <= 0)', async () => {
      const res = await api().post('/api/productos').send({ ...helmetData, precio: 0 });
      expect(res.status).toBe(400);
      expect(res.body.error.mensaje).toBe('El precio debe ser un número mayor que 0');
    });

    it('400 si el JSON está mal escrito', async () => {
      const res = await api().post('/api/productos').set('Content-Type', 'application/json').send('{"nombre": ');
      expect(res.status).toBe(400);
      expect(res.body.error.codigo).toBe('JSON_INVALIDO');
    });

    it('400 si el id no es un entero positivo', async () => {
      const res = await api().get('/api/productos/abc');
      expect(res.status).toBe(400);
    });

    it('404 al actualizar o eliminar un producto inexistente', async () => {
      expect((await api().put('/api/productos/99').send(helmetData)).status).toBe(404);
      expect((await api().delete('/api/productos/99')).status).toBe(404);
    });

    it('404 para rutas que no existen', async () => {
      const res = await request(app).get('/no-existe');
      expect(res.status).toBe(404);
      expect(res.body.error.codigo).toBe('RUTA_NO_ENCONTRADA');
    });
  });
});
