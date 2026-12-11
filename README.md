# 🏍️ Almacén de Motos API

API REST para gestionar los productos de un almacén de motos (cascos, aceites, llantas, repuestos...).
Permite crear, listar, consultar, actualizar y eliminar productos (CRUD).

**Stack:** Express.js 5 · TypeScript · Prisma ORM 7 · PostgreSQL en Supabase · Vitest · Swagger


## Arquitectura

El proyecto usa **arquitectura hexagonal** organizada en 4 capas, con **CQRS** y un **mediator** propio.
Las dependencias siempre apuntan hacia el dominio.
El código está en inglés, excepto la entidad `Producto` y sus atributos (`nombre`, `descripcion`, `precio`),
que conservan los nombres exigidos por la actividad.

```
presentation  ──►  application  ──►  domain  ◄──  infrastructure
(Express: rutas,   (Commands, Queries,  (Producto,     (Prisma: implementa
 controllers)       Handlers, Mediator)  reglas,        el repositorio)
                                         puertos)
```

- **presentation**: adaptadores de **entrada**, por donde llegan las peticiones (HTTP).
- **application**: casos de uso; cada operación es un Command (escribe) o una Query (lee).
- **domain**: la entidad y sus reglas. No depende de ninguna librería.
- **infrastructure**: adaptadores de **salida**, lo que la aplicación usa (base de datos, configuración).

```
src/
├─ domain/product/             Capa de dominio (no conoce Express ni Prisma)
│  ├─ Producto.ts              Entidad con sus reglas (nombre obligatorio, precio > 0...)
│  ├─ ProductRepository.ts     Puerto: interfaz para guardar/leer productos
│  └─ errors.ts                ValidationError, ProductNotFoundError
├─ application/                Casos de uso
│  ├─ mediator/Mediator.ts     Envía cada Command/Query a su Handler
│  ├─ products/commands/       Escriben: CreateProduct, UpdateProduct, DeleteProduct
│  ├─ products/queries/        Leen: ListProducts, GetProduct
│  └─ registerHandlers.ts      Asocia cada mensaje con su handler
├─ presentation/http/          Adaptador de entrada (Express)
│  ├─ app.ts                   Arma la app: middlewares, rutas, Swagger
│  ├─ controllers/             ProductController: HTTP -> mediator
│  ├─ routes/                  products.routes.ts
│  ├─ middlewares/             requireApiKey, errorHandler
│  └─ validation.ts            Forma del JSON y del id (zod)
├─ infrastructure/             Adaptadores de salida
│  ├─ persistence/prisma/      PrismaProductRepository: implementa el puerto con Prisma
│  └─ config/env.ts            Variables de entorno
└─ main.ts                     Conecta todas las piezas y arranca el servidor
```

### Recorrido de una petición

`POST /api/productos` →
1. `requireApiKey` revisa el header `x-api-key`.
2. `ProductController.create` valida la forma del JSON y envía `CreateProductCommand` al **mediator**.
3. El mediator llama a `CreateProductHandler`.
4. El handler crea la entidad `Producto` (se validan las reglas) y la guarda con el **repositorio**.
5. `PrismaProductRepository` inserta la fila con Prisma (sin SQL manual).
6. Si algo falla, `errorHandler` responde con el código HTTP correcto.

## Endpoints

Todas las rutas de productos requieren el header `x-api-key`.

| Método | Ruta                  | Descripción             | Respuesta OK |
|--------|-----------------------|-------------------------|--------------|
| GET    | `/api/productos`      | Listar productos        | 200          |
| GET    | `/api/productos/:id`  | Obtener un producto     | 200          |
| POST   | `/api/productos`      | Crear un producto       | 201          |
| PUT    | `/api/productos/:id`  | Actualizar un producto  | 200          |
| DELETE | `/api/productos/:id`  | Eliminar un producto    | 204          |
| GET    | `/health`             | Estado (público)        | 200          |
| GET    | `/docs`               | Swagger UI (público)    | 200          |

Ejemplo de body:

```json
{
  "nombre": "Casco integral LS2 Rapid",
  "descripcion": "Casco certificado DOT, talla M, color negro mate",
  "precio": 389900
}
```

### Manejo de errores

Todos los errores tienen el mismo formato: `{ "error": { "codigo", "mensaje", "detalles?" } }`

| Caso                                      | Código HTTP | `codigo`                 |
|-------------------------------------------|-------------|--------------------------|
| Falta un campo o tiene tipo incorrecto    | 400         | `DATOS_INVALIDOS`        |
| Regla del negocio rota (precio <= 0, ...) | 400         | `DATOS_INVALIDOS`        |
| JSON mal escrito                          | 400         | `JSON_INVALIDO`          |
| Sin API key o API key incorrecta          | 401         | `NO_AUTORIZADO`          |
| El producto no existe                     | 404         | `PRODUCTO_NO_ENCONTRADO` |
| La ruta no existe                         | 404         | `RUTA_NO_ENCONTRADA`     |
| Error inesperado                          | 500         | `ERROR_INTERNO`          |

## Cómo ejecutarlo

Requisitos: Node.js 20.19 o superior y una cuenta gratuita en [Supabase](https://supabase.com).

1. **Configurar variables:**
   ```bash
   cp .env.example .env   # pegar DATABASE_URL y definir API_KEY
   ```
2. **Instalar dependencias** (también genera el cliente de Prisma):
   ```bash
   npm install
   ```
3. **Crear la tabla con Prisma** (el ORM genera la migración y la aplica):
   ```bash
   npm run prisma:migrate -- --name init
   npm run db:seed        # opcional: carga 5 productos de ejemplo
   ```
4. **Arrancar el servidor: **
   ```bash
   npm run dev
   ```
5. Abrir <http://localhost:3000/docs>, pulsar **Authorize** y escribir la API key.
   También se puede importar `docs/postman_collection.json` en Postman (cambiar la variable `apiKey`).

## Pruebas

```bash
npm test               # pruebas unitarias (dominio, mediator, handlers) y HTTP (supertest)
npm run test:coverage  # con reporte de cobertura
```

Las pruebas usan un repositorio en memoria (`tests/support/InMemoryProductRepository.ts`),
así que no necesitan base de datos. Esto es posible gracias a la arquitectura hexagonal:
basta con cambiar el adaptador.

