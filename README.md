# Licorería 200 Copas — Backend API

Backend inicial en NestJS + TypeScript + TypeORM + MySQL.

## Requisitos
- Node.js 20 LTS o superior
- MySQL 8

## Instalación
1. `npm install`
2. Copiar `.env.example` a `.env` y completar credenciales.
3. Crear la base: `CREATE DATABASE licoreria_200_copas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
4. Ejecutar `npm run start:dev`.
5. Abrir `http://localhost:3000/docs` para Swagger.

` synchronize` está desactivado deliberadamente. Generar y revisar migraciones TypeORM antes de crear/modificar tablas.

## Endpoints implementados
- `GET /api/health` público
- `POST /api/auth/login`
- `GET /api/auth/profile`
- CRUD productos (`GET/POST/PATCH/DELETE /api/products`)
- Listados `/api/categories`, `/api/suppliers`, `/api/inventory`

## Importante
Las entidades reflejan las 18 tablas planificadas. Este entregable es una base backend inicial: aún deben desarrollarse los flujos transaccionales de compras, ventas y ajustes, administración de usuarios/roles/permisos, migraciones, pruebas y auditoría antes de producción. Para crear el primer administrador, define temporalmente `ADMIN_EMAIL` y `ADMIN_PASSWORD` (mínimo 12 caracteres) en el entorno y ejecuta `npm run seed:admin`. El script no sobrescribe un usuario existente. Después elimina la contraseña del entorno.

## API completa de las 18 tablas

Se agregaron las rutas CRUD bajo `/api/management/:resource` y las operaciones transaccionales bajo `/api/operations`. Consulta `docs/API_18_MODULOS.md` para ver los 18 recursos, los cuerpos JSON y los endpoints de anulación.

La conexión mantiene `synchronize: false`. No ejecutes cambios manuales en la base de datos para esta actualización: las 18 tablas ya están contempladas en el esquema SQL entregado.
