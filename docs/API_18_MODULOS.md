# API de las 18 tablas - Licorería 200 Copas

Base URL: `http://localhost:3000/api`

Todas las rutas requieren `Authorization: Bearer <accessToken>`, excepto `POST /auth/login`.
Los identificadores `BIGINT UNSIGNED` se envían preferentemente como cadenas para evitar pérdida de precisión.

## Administración CRUD

Las rutas siguientes usan el controlador común `/management/:resource`:

| Tabla | Recurso | Operaciones |
|---|---|---|
| rol | `roles` | GET lista/detalle, POST, PATCH, DELETE lógico |
| usuario | `users` | GET lista/detalle, POST, PATCH, DELETE lógico |
| permiso | `permissions` | GET lista/detalle, POST, PATCH, DELETE |
| usuario_rol | `user-roles` | GET lista/detalle, POST, DELETE |
| rol_permiso | `role-permissions` | GET lista/detalle, POST, DELETE |
| categoria | `categories` | GET lista/detalle, POST, PATCH, DELETE lógico |
| producto | `products` | GET lista/detalle, POST, PATCH, DELETE lógico |
| proveedor | `suppliers` | GET lista/detalle, POST, PATCH, DELETE lógico |
| sucursal | `branches` | GET lista/detalle, POST, PATCH, DELETE lógico |
| almacen | `warehouses` | GET lista/detalle, POST, PATCH, DELETE lógico |
| inventario | `inventory` | GET lista/detalle; escritura solo por operaciones |
| compra | `purchases` | GET lista/detalle; escritura solo por operaciones |
| detalle_compra | `purchase-details` | GET lista/detalle; escritura solo por operaciones |
| venta | `sales` | GET lista/detalle; escritura solo por operaciones |
| detalle_venta | `sale-details` | GET lista/detalle; escritura solo por operaciones |
| ajuste_inventario | `adjustments` | GET lista/detalle; escritura solo por operaciones |
| detalle_ajuste | `adjustment-details` | GET lista/detalle; escritura solo por operaciones |
| movimiento_inventario | `inventory-movements` | GET lista/detalle; escritura solo por operaciones |

### Rutas comunes

- `GET /management/:resource?page=1&limit=20`
- `GET /management/:resource/:id`
- `POST /management/:resource`
- `PATCH /management/:resource/:id`
- `DELETE /management/:resource/:id`

Para tablas con clave primaria compuesta, el ID de la URL se forma con los valores separados por guion:
`/management/user-roles/1-2` y `/management/role-permissions/1-3`.

En `users`, enviar `password` al crear o cambiar contraseña. El backend lo almacena con bcrypt; nunca enviar `passwordHash`.

### Ejemplos de recursos

`POST /management/roles`
```json
{ "nombre": "VENDEDOR", "descripcion": "Personal de ventas", "activo": true }
```

`POST /management/users`
```json
{ "nombre": "Ana", "apellido": "Pérez", "correo": "ana@200copas.com", "password": "ClaveSegura2026!", "activo": true }
```

`POST /management/user-roles`
```json
{ "idUsuario": "2", "idRol": "1" }
```

`POST /management/role-permissions`
```json
{ "idRol": "1", "idPermiso": "1" }
```

## Operaciones transaccionales

No se permite modificar directamente inventario, compras, ventas, ajustes, sus detalles ni movimientos mediante CRUD genérico. Esto evita cambiar stock sin dejar un historial coherente.

### Registrar compra

`POST /operations/purchases`
```json
{
  "idProveedor": "1",
  "idAlmacen": "1",
  "detalles": [
    { "idProducto": "1", "cantidad": 12, "costoUnitario": 35.50 }
  ]
}
```

Crea compra y detalles, aumenta existencias y registra movimientos `ENTRADA_COMPRA`. El usuario se obtiene del JWT.

### Registrar venta

`POST /operations/sales`
```json
{
  "idAlmacen": "1",
  "detalles": [
    { "idProducto": "1", "cantidad": 2, "precioUnitario": 49.90 }
  ]
}
```

`precioUnitario` es opcional; si se omite, se usa `producto.precio_venta`. Verifica stock, descuenta existencias y registra `SALIDA_VENTA`.

### Registrar ajuste

`POST /operations/adjustments`
```json
{
  "idAlmacen": "1",
  "motivo": "Conteo físico de productos",
  "detalles": [
    { "idProducto": "1", "cantidad": 3, "tipo": "ENTRADA" },
    { "idProducto": "2", "cantidad": 1, "tipo": "SALIDA" }
  ]
}
```

Los tipos admitidos son `ENTRADA` y `SALIDA`. Una salida no puede dejar stock negativo.

### Anular operaciones

- `PATCH /operations/purchases/:id/cancel`
- `PATCH /operations/sales/:id/cancel`
- `PATCH /operations/adjustments/:id/cancel`

La anulación revierte el stock y crea movimientos compensatorios. Una compra no puede anularse si ya no existe stock suficiente para revertirla. Una operación anulada no puede anularse otra vez.

## Notas

- Los procesos de compra, venta y ajuste se ejecutan dentro de transacciones MySQL.
- Los importes se guardan con dos decimales y las cantidades con tres.
- `DELETE` es lógico para entidades que tienen el campo `activo`; para las tablas de relación se elimina el vínculo.
- No se usa `synchronize`; la estructura de la base de datos no se modifica al iniciar la API.
- La autenticación actual protege las rutas con JWT. La administración de roles/permisos permite mantener las asignaciones, pero no se agregó un guard de autorización por permiso: todos los usuarios autenticados conservan acceso a las rutas protegidas hasta definir la matriz de autorización del negocio.
