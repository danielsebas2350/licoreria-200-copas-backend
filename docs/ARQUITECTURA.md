# Arquitectura

- Controller: capa HTTP y documentación.
- DTO: validación y whitelist de entradas.
- Service: reglas de negocio.
- Entity: persistencia TypeORM.
- Database: conexión y migraciones.

## Criterios
- Módulos por dominio y responsabilidades acotadas.
- API REST versionable mediante prefijo configurable.
- JWT stateless y bcrypt para contraseñas.
- `DECIMAL` para dinero y cantidades, nunca `FLOAT`.
- Paginación en listados grandes.
- Desactivación lógica para preservar trazabilidad.
- Migraciones revisadas; no activar `synchronize` en producción.
- Configuración por variables de entorno.

## Transacciones de inventario (obligatorias al implementar)
Confirmar venta: abrir transacción; bloquear filas de inventario con `pessimistic_write`; validar stock; descontar; insertar movimiento; marcar venta CONFIRMADA; confirmar transacción. Ante error, rollback.

Confirmar compra: abrir transacción; insertar compra/detalles; bloquear o crear inventario; sumar stock; registrar movimientos; marcar CONFIRMADA. Evitar confirmar dos veces.

## Escalabilidad
Índices en FK/campos de búsqueda, paginación, logs estructurados, métricas, backups, pruebas de concurrencia, caché sólo tras medir rendimiento y servicios stateless para escalar horizontalmente.
