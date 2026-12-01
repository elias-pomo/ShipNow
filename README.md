# ShipNow API

API REST para una plataforma de logística, desarrollada con **Node.js**, **Express** y **MongoDB** (Mongoose).
Proyecto integrador de Backend III (Coderhouse). Esta versión corresponde a la **Pre-entrega del Módulo 1**: estructura por capas, configuración de entorno validada y constantes del dominio.

## Requisitos

- Node.js 20 o superior
- Una base de MongoDB (local o en MongoDB Atlas)

## Cómo correrlo localmente

1. Clonar el repositorio e instalar las dependencias:

   ```bash
   git clone <url-del-repo>
   cd ShipNow
   npm install
   ```

2. Crear el archivo `.env` a partir del ejemplo y completar los valores:

   ```bash
   cp .env.example .env
   ```

   | Variable      | Descripción                                   | Ejemplo                               |
   |---------------|-----------------------------------------------|---------------------------------------|
   | `PORT`        | Puerto de la API                              | `8080`                                |
   | `MONGODB_URI` | Cadena de conexión a MongoDB                  | `mongodb://127.0.0.1:27017/shipnow`   |
   | `NODE_ENV`    | `development`, `production` o `test`          | `development`                         |

3. Levantar el servidor:

   ```bash
   npm run dev    # modo desarrollo, se reinicia al guardar cambios
   npm start      # modo normal
   ```

Si falta alguna variable obligatoria, la app **no arranca** y muestra cuál falta:

```
Error: Faltan variables de entorno obligatorias: MONGODB_URI. Revisá tu archivo .env (usá .env.example como guía).
```

## Estructura

```
src/
├── config/
│   ├── env.config.js      # Único lugar que lee process.env. Valida y exporta `config`
│   └── db.config.js       # Conexión a MongoDB (recibe la URI por parámetro)
├── constants/index.js     # Roles, estados y status HTTP (Object.freeze)
├── models/                # Esquemas de Mongoose (solo estructura de datos)
├── repositories/          # Único lugar que usa Mongoose
├── services/              # Reglas de negocio
├── controllers/           # Entrada HTTP: req/res y status codes
├── routes/                # Conectan cada path con su método del controller
├── middlewares/           # 404 y manejo de errores
├── utils/                 # AppError y hash de contraseñas
├── app.js                 # Arma la app de Express (sin levantarla)
└── server.js              # Valida config, conecta a Mongo y levanta el servidor
```

Flujo de dependencias: **Router → Controller → Service → Repository → Model**. Ninguna capa salta a otra: el Controller nunca importa Mongoose ni un modelo.

## Endpoints

Todas las respuestas tienen la forma `{ status: 'success', payload }` o `{ status: 'error', error }`.

### Productos — `/api/products`

| Método | Ruta                | Descripción                                    |
|--------|---------------------|------------------------------------------------|
| GET    | `/api/products`     | Lista los productos **disponibles** (con stock) |
| GET    | `/api/products/:pid`| Obtiene un producto                            |
| POST   | `/api/products`     | Crea un producto                               |
| PUT    | `/api/products/:pid`| Actualiza un producto                          |
| DELETE | `/api/products/:pid`| Elimina un producto                            |

Body de ejemplo para crear:

```json
{ "name": "Caja mediana", "category": "embalaje", "price": 1500, "stock": 20 }
```

El campo `status` (`available` / `out_of_stock`) no se envía: lo calcula la API según el stock.

### Usuarios — `/api/users`

| Método | Ruta              | Descripción          |
|--------|-------------------|----------------------|
| GET    | `/api/users`      | Lista los usuarios   |
| GET    | `/api/users/:uid` | Obtiene un usuario   |
| POST   | `/api/users`      | Crea un usuario      |
| PUT    | `/api/users/:uid` | Actualiza nombre, apellido o rol |
| DELETE | `/api/users/:uid` | Elimina un usuario   |

Body de ejemplo para crear:

```json
{ "firstName": "Ana", "lastName": "García", "email": "ana@mail.com", "password": "claveSegura123" }
```

El rol por defecto es `user`. La contraseña se guarda hasheada y nunca se devuelve en las respuestas.

## ¿Por qué esta separación entre Service y Repository?

La idea es que cada capa tenga **una sola razón para cambiar**:

- **El Repository sabe *cómo* se guardan y se buscan los datos.** Es el único que conoce Mongoose. Además de buscar y guardar, encapsula los detalles de acceso que no deberían repetirse en cada consulta: la **proyección por defecto** (nunca devuelve `__v`, y en usuarios nunca devuelve el hash de la contraseña), el **orden por defecto**, el uso de `.lean()` para devolver objetos planos y el manejo de ids con formato inválido. Si mañana cambiamos MongoDB por otra base o agregamos caché, solo se toca esta capa.

- **El Service sabe *qué* reglas tiene el negocio.** Por ejemplo: el catálogo público solo muestra productos con stock; el estado de un producto se deriva de su stock y el cliente no puede elegirlo; no puede haber dos usuarios con el mismo email; la contraseña se hashea antes de guardarse. Estas reglas no dependen de Express ni de MongoDB, así que se pueden testear de forma aislada simulando el Repository.

Un ejemplo concreto de la división: para listar productos disponibles, el **Service** decide la regla ("solo los que tienen stock") y le pide al **Repository** `getAll({ status: AVAILABLE })`; el Repository resuelve cómo hacer esa consulta en Mongo. Si la regla cambia, se modifica el Service; si cambia la forma de consultar, se modifica el Repository.

El **Controller** queda como única puerta de entrada HTTP: lee `req`, llama al Service y devuelve el status code correspondiente. Los errores de negocio (`404`, `400`, `409`) se lanzan desde el Service como `AppError` y un middleware los traduce a la respuesta HTTP, así el Service nunca toca `res`.
