
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityTarget, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { Rol } from '../../database/entities/rol.entity';
import { Usuario } from '../../database/entities/usuario.entity';
import { Permiso } from '../../database/entities/permiso.entity';
import { UsuarioRol } from '../../database/entities/usuario-rol.entity';
import { RolPermiso } from '../../database/entities/rol-permiso.entity';
import { Categoria } from '../../database/entities/categoria.entity';
import { Producto } from '../../database/entities/producto.entity';
import { Proveedor } from '../../database/entities/proveedor.entity';
import { Sucursal } from '../../database/entities/sucursal.entity';
import { Almacen } from '../../database/entities/almacen.entity';
import { Inventario } from '../../database/entities/inventario.entity';
import { Compra } from '../../database/entities/compra.entity';
import { DetalleCompra } from '../../database/entities/detalle_compra.entity';
import { Venta } from '../../database/entities/venta.entity';
import { DetalleVenta } from '../../database/entities/detalle_venta.entity';
import { AjusteInventario } from '../../database/entities/ajuste_inventario.entity';
import { DetalleAjuste } from '../../database/entities/detalle_ajuste.entity';
import { MovimientoInventario } from '../../database/entities/movimiento_inventario.entity';

const RESOURCES: Record<string, EntityTarget<any>> = {
  roles: Rol,
  users: Usuario,
  permissions: Permiso,
  'user-roles': UsuarioRol,
  'role-permissions': RolPermiso,
  categories: Categoria,
  products: Producto,
  suppliers: Proveedor,
  branches: Sucursal,
  warehouses: Almacen,
  inventory: Inventario,
  purchases: Compra,
  'purchase-details': DetalleCompra,
  sales: Venta,
  'sale-details': DetalleVenta,
  adjustments: AjusteInventario,
  'adjustment-details': DetalleAjuste,
  'inventory-movements': MovimientoInventario,
};

const TRANSACTIONAL = new Set([
  'inventory',
  'purchases',
  'purchase-details',
  'sales',
  'sale-details',
  'adjustments',
  'adjustment-details',
  'inventory-movements',
]);

@Injectable()
export class ManagementService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async getDashboard(userId: string) {
    const permisosUsuario = await this.dataSource.query(
      `SELECT DISTINCT p.nombre
       FROM usuario_rol ur
       INNER JOIN rol r ON r.id_rol = ur.id_rol
       INNER JOIN rol_permiso rp ON rp.id_rol = r.id_rol
       INNER JOIN permiso p ON p.id_permiso = rp.id_permiso
       WHERE ur.id_usuario = ?
         AND r.activo = 1`,
      [String(userId)],
    );

    const nombresPermisos = permisosUsuario.map(
      (permiso: { nombre: string }) => permiso.nombre,
    );

    const puedeVerReportes =
      nombresPermisos.includes('reports.read');

    const puedeVerProductos =
      nombresPermisos.includes('products.read');

    const puedeVerVentas =
      nombresPermisos.includes('sales.create') ||
      puedeVerReportes;

    const puedeVerCompras =
      nombresPermisos.includes('purchases.create') ||
      puedeVerReportes;

    const puedeVerInventario =
      nombresPermisos.includes('inventory.read');

    const [
      productos,
      ventas,
      inventarios,
      compras,
      proveedores,
    ] = await Promise.all([
      puedeVerProductos
        ? this.dataSource.query(
            `SELECT
               id_producto AS id,
               nombre,
               codigo,
               stock_minimo AS stockMinimo,
               activo
             FROM producto
             WHERE activo = 1
             ORDER BY nombre ASC`,
          )
        : Promise.resolve([]),

      puedeVerVentas
        ? this.dataSource.query(
            `SELECT
               id_venta AS id,
               fecha,
               total,
               estado
             FROM venta
             ORDER BY fecha DESC, id_venta DESC
             LIMIT 100`,
          )
        : Promise.resolve([]),

      puedeVerInventario
        ? this.dataSource.query(
            `SELECT
               id_inventario AS id,
               id_producto AS idProducto,
               stock_actual AS stockActual
             FROM inventario`,
          )
        : Promise.resolve([]),

      puedeVerCompras
        ? this.dataSource.query(
            `SELECT
               id_compra AS id,
               id_proveedor AS idProveedor,
               fecha,
               total,
               estado
             FROM compra
             ORDER BY fecha DESC, id_compra DESC
             LIMIT 100`,
          )
        : Promise.resolve([]),

      puedeVerCompras
        ? this.dataSource.query(
            `SELECT
               id_proveedor AS id,
               nombre
             FROM proveedor
             WHERE activo = 1
             ORDER BY nombre ASC`,
          )
        : Promise.resolve([]),
    ]);

    return {
      productos,
      ventas,
      inventarios,
      compras,
      proveedores,
      permisos: {
        puedeVerProductos,
        puedeVerVentas,
        puedeVerCompras,
        puedeVerReportes,
        puedeVerInventario,
      },
    };
  }

  private getRepository(resource: string): Repository<any> {
    const entity = RESOURCES[resource];

    if (!entity) {
      throw new NotFoundException(`Recurso no válido: ${resource}`);
    }

    return this.dataSource.getRepository(entity);
  }

  private clean<T>(resource: string, value: T): T {
    if (resource === 'users' && value && typeof value === 'object') {
      const copy: any = { ...(value as any) };
      delete copy.passwordHash;
      return copy;
    }

    return value;
  }

  async findAll(resource: string, page = 1, limit = 20) {
    const repo = this.getRepository(resource);

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));

    const where =
      resource === 'users' || resource === 'roles'
        ? {}
        : repo.metadata.columns.some(
            (column) => column.propertyName === 'activo',
          )
          ? { activo: true }
          : {};

    const direction =
      resource === 'inventory-movements' ? 'DESC' : 'ASC';

    const order = repo.metadata.primaryColumns.reduce(
      (result: any, column) => {
        result[column.propertyName] = direction;
        return result;
      },
      {},
    );

    const [data, total] = await repo.findAndCount({
      where,
      order,
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    });

    return {
      data: data.map((item: any) => this.clean(resource, item)),
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        pages: Math.ceil(total / safeLimit),
      },
    };
  }

  async findOne(resource: string, id: string) {
    const repo = this.getRepository(resource);
    const where = this.idWhere(repo, id);
    const item = await repo.findOne({ where });

    if (!item) {
      throw new NotFoundException('Registro no encontrado');
    }

    return this.clean(resource, item);
  }

  async create(resource: string, body: Record<string, any>) {
    this.assertWritable(resource);

    const repo = this.getRepository(resource);
    const data = await this.prepareData(resource, repo, body, true);

    try {
      const saved = await repo.save(repo.create(data));
      return this.clean(resource, saved);
    } catch (error: any) {
      this.translateDatabaseError(error);
    }
  }

  async update(
    resource: string,
    id: string,
    body: Record<string, any>,
  ) {
    this.assertWritable(resource);

    const repo = this.getRepository(resource);
    const where = this.idWhere(repo, id);
    const current = await repo.findOne({ where });

    if (!current) {
      throw new NotFoundException('Registro no encontrado');
    }

    const data = await this.prepareData(resource, repo, body, false);
    Object.assign(current, data);

    try {
      const saved = await repo.save(current);
      return this.clean(resource, saved);
    } catch (error: any) {
      this.translateDatabaseError(error);
    }
  }

  async remove(resource: string, id: string) {
    this.assertWritable(resource);

    const repo = this.getRepository(resource);
    const where = this.idWhere(repo, id);
    const current = await repo.findOne({ where });

    if (!current) {
      throw new NotFoundException('Registro no encontrado');
    }

    if (
      repo.metadata.columns.some(
        (column) => column.propertyName === 'activo',
      )
    ) {
      current.activo = false;
      await repo.save(current);

      return {
        message: 'Registro desactivado correctamente',
      };
    }

    try {
      await repo.remove(current);

      return {
        message: 'Registro eliminado correctamente',
      };
    } catch (error: any) {
      this.translateDatabaseError(error);
    }
  }

  private assertWritable(resource: string) {
    if (TRANSACTIONAL.has(resource)) {
      throw new BadRequestException(
        'Este recurso se modifica mediante /operations para mantener consistente el inventario y su historial.',
      );
    }
  }

  private idWhere(repo: Repository<any>, id: string) {
    const keys = repo.metadata.primaryColumns;

    if (keys.length === 1) {
      return {
        [keys[0].propertyName]: id,
      };
    }

    const parts = id.split('-');

    if (
      parts.length !== keys.length ||
      parts.some((part) => !part)
    ) {
      throw new BadRequestException(
        `ID compuesto inválido. Formato: ${keys
          .map((key) => key.propertyName)
          .join('-')}`,
      );
    }

    return keys.reduce((where: any, key, index) => {
      where[key.propertyName] = parts[index];
      return where;
    }, {});
  }

  private async prepareData(
    resource: string,
    repo: Repository<any>,
    body: Record<string, any>,
    creating: boolean,
  ) {
    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body)
    ) {
      throw new BadRequestException(
        'El cuerpo debe ser un objeto JSON',
      );
    }

    const allowed = new Set(
      repo.metadata.columns.map(
        (column) => column.propertyName,
      ),
    );

    if (resource === 'users') {
      allowed.delete('passwordHash');
      allowed.add('password');
    }

    const unknown = Object.keys(body).filter(
      (key) => !allowed.has(key),
    );

    if (unknown.length) {
      throw new BadRequestException(
        `Campos no permitidos: ${unknown.join(', ')}`,
      );
    }

    const data: Record<string, any> = { ...body };

    if (resource === 'roles' && 'activo' in data) {
      const estado = data.activo;

      if (
        ![true, false, 0, 1, '0', '1'].includes(estado)
      ) {
        throw new BadRequestException(
          'El estado del rol debe ser Activo (1) o Inactivo (0)',
        );
      }

      data.activo =
        estado === true ||
        estado === 1 ||
        estado === '1';
    }

    if (resource === 'roles' && creating && !('activo' in data)) {
      data.activo = true;
    }

    delete data.id;
    delete data.createdAt;
    delete data.updatedAt;

    for (const column of repo.metadata.columns) {
      const key = column.propertyName;

      if (!(key in data) || data[key] === undefined) {
        continue;
      }

      const value = data[key];

      if (value === null) {
        if (!column.isNullable) {
          throw new BadRequestException(
            `${key} no admite valores nulos`,
          );
        }

        continue;
      }

      const type = String(column.type).toLowerCase();

      if (
        ['varchar', 'text', 'mediumtext', 'longtext'].includes(type)
      ) {
        if (typeof value !== 'string') {
          throw new BadRequestException(`${key} debe ser texto`);
        }

        if (
          column.length &&
          value.length > Number(column.length)
        ) {
          throw new BadRequestException(
            `${key} supera ${column.length} caracteres`,
          );
        }
      } else if (type === 'bigint') {
        if (!/^\d+$/.test(String(value))) {
          throw new BadRequestException(
            `${key} debe ser un identificador numérico válido`,
          );
        }

        data[key] = String(value);
      } else if (
        type === 'decimal' ||
        type === 'numeric'
      ) {
        if (!/^-?\d+(\.\d+)?$/.test(String(value))) {
          throw new BadRequestException(`${key} debe ser numérico`);
        }

        const pieces = String(value)
          .replace('-', '')
          .split('.');

        if (
          column.scale != null &&
          (pieces[1] || '').length > column.scale
        ) {
          throw new BadRequestException(
            `${key} admite como máximo ${column.scale} decimales`,
          );
        }

        if (
          column.precision != null &&
          pieces.join('').length > column.precision
        ) {
          throw new BadRequestException(
            `${key} supera la precisión permitida`,
          );
        }

        data[key] = String(value);
      } else if (type === 'boolean') {
        if (
          ![true, false, 0, 1, '0', '1'].includes(value)
        ) {
          throw new BadRequestException(`${key} debe ser booleano`);
        }

        data[key] =
          value === true ||
          value === 1 ||
          value === '1';
      } else if (
        ['int', 'integer', 'smallint', 'tinyint'].includes(type)
      ) {
        if (!Number.isInteger(Number(value))) {
          throw new BadRequestException(`${key} debe ser entero`);
        }

        data[key] = Number(value);
      } else if (
        ['datetime', 'timestamp', 'date'].includes(type)
      ) {
        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
          throw new BadRequestException(`${key} debe ser una fecha válida`);
        }

        data[key] = date;
      }
    }

    if (resource === 'users') {
      const password = data.password;
      delete data.password;

      if (password !== undefined) {
        if (
          typeof password !== 'string' ||
          password.length < 8
        ) {
          throw new BadRequestException(
            'La contraseña debe tener al menos 8 caracteres',
          );
        }

        data.passwordHash = await bcrypt.hash(password, 12);
      } else if (creating) {
        throw new BadRequestException(
          'El campo password es obligatorio al crear un usuario',
        );
      }
    }

    return data;
  }

  private translateDatabaseError(error: any): never {
    if (error?.code === 'ER_DUP_ENTRY') {
      throw new ConflictException(
        'Ya existe un registro con esos datos únicos',
      );
    }

    if (
      error?.code === 'ER_NO_REFERENCED_ROW_2' ||
      error?.code === 'ER_ROW_IS_REFERENCED_2'
    ) {
      throw new ConflictException(
        'No se puede completar la operación porque existen referencias relacionadas o falta un registro relacionado',
      );
    }

    throw error;
  }
}
