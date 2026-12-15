# API inicial
Base: `/api`

| Método | Ruta | Uso |
|---|---|---|
| GET | `/health` | Estado del servicio (público) |
| POST | `/auth/login` | Inicio de sesión |
| GET | `/auth/profile` | Perfil del token |
| GET/POST | `/products` | Listar/crear productos |
| GET/PATCH/DELETE | `/products/:id` | Consultar/editar/desactivar |
| GET | `/categories` | Listar categorías |
| GET | `/suppliers` | Listar proveedores |
| GET | `/inventory` | Consultar existencias |

Swagger: `/docs`.
