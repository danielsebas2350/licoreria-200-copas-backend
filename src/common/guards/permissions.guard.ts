import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';

import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { REQUIRED_PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { SKIP_PERMISSIONS_KEY } from '../decorators/skip-permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const handler = context.getHandler();
    const controller = context.getClass();

    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_KEY,
      [handler, controller],
    );

    if (isPublic) {
      return true;
    }

    const skipPermissions = this.reflector.getAllAndOverride<boolean>(
      SKIP_PERMISSIONS_KEY,
      [handler, controller],
    );

    if (skipPermissions) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;

    if (!userId) {
      throw new ForbiddenException('Usuario no autenticado');
    }

    const declaredPermissions = this.reflector.getAllAndOverride<string[]>(
      REQUIRED_PERMISSIONS_KEY,
      [handler, controller],
    );

    const routePath = [
      request.baseUrl || '',
      request.route?.path || '',
    ].join('/');

    const requiredPermissions =
      declaredPermissions?.length
        ? declaredPermissions
        : this.resolvePermission(
            request.method,
            request.params?.resource,
            routePath,
          );

    if (!requiredPermissions.length) {
      throw new ForbiddenException(
        'Esta ruta no tiene un permiso autorizado',
      );
    }

    const placeholders = requiredPermissions.map(() => '?').join(', ');

    const rows = await this.dataSource.query(
      `SELECT DISTINCT p.nombre
       FROM usuario_rol ur
       INNER JOIN rol r ON r.id_rol = ur.id_rol
       INNER JOIN rol_permiso rp ON rp.id_rol = r.id_rol
       INNER JOIN permiso p ON p.id_permiso = rp.id_permiso
       WHERE ur.id_usuario = ?
         AND r.activo = 1
         AND p.nombre IN (${placeholders})`,
      [String(userId), ...requiredPermissions],
    );

    const granted = new Set(
      rows.map((row: { nombre: string }) => row.nombre),
    );

    const authorized = requiredPermissions.some((permission) =>
      granted.has(permission),
    );

    if (!authorized) {
      throw new ForbiddenException(
        'No tienes permisos para realizar esta acción',
      );
    }

    return true;
  }

  private resolvePermission(
    method: string,
    resource?: string,
    routePath?: string,
  ): string[] {
    const httpMethod = method.toUpperCase();

    const actionByMethod: Record<string, string> = {
      GET: 'read',
      POST: 'create',
      PATCH: 'update',
      PUT: 'update',
      DELETE: 'delete',
    };

    const action = actionByMethod[httpMethod];

    if (!action) {
      return [];
    }

    const path = (routePath || '')
      .replace(/\/+/g, '/')
      .toLowerCase();

    const segments = path.split('/').filter(Boolean);
    const operationsIndex = segments.indexOf('operations');

    if (operationsIndex !== -1) {
      const operation = segments[operationsIndex + 1];
      const lastSegment = segments[segments.length - 1];

      if (httpMethod === 'POST') {
        const permissions: Record<string, string> = {
          purchases: 'purchases.create',
          sales: 'sales.create',
          adjustments: 'adjustments.create',
        };

        return permissions[operation]
          ? [permissions[operation]]
          : [];
      }

      if (httpMethod === 'PATCH' && lastSegment === 'cancel') {
        const cancelPermissions: Record<string, string> = {
          purchases: 'purchases.cancel',
          sales: 'sales.cancel',
          adjustments: 'adjustments.cancel',
        };

        return cancelPermissions[operation]
          ? [cancelPermissions[operation]]
          : [];
      }

      return [];
    }

    const currentResource =
      resource ||
      this.getResourceFromPath(segments);

    if (!currentResource) {
      return [];
    }

    // Consultar ventas e historial está permitido a vendedores
    // y a usuarios que tengan acceso a los reportes.
    if (
      (currentResource === 'sales' ||
        currentResource === 'sale-details') &&
      httpMethod === 'GET'
    ) {
      return ['sales.create', 'reports.read'];
    }

    const transactionalResources = [
      'purchases',
      'purchase-details',
      'adjustments',
      'adjustment-details',
    ];

    if (
      transactionalResources.includes(currentResource) &&
      httpMethod === 'GET'
    ) {
      return ['reports.read'];
    }

    if (currentResource === 'inventory-movements') {
      return httpMethod === 'GET'
        ? ['movements.read']
        : [];
    }

    if (currentResource === 'user-roles') {
      return httpMethod === 'GET'
        ? ['roles.read']
        : ['user-roles.assign'];
    }

    if (currentResource === 'role-permissions') {
      return httpMethod === 'GET'
        ? ['permissions.read']
        : ['permissions.assign'];
    }

    if (currentResource === 'permissions' && httpMethod !== 'GET') {
      return ['permissions.assign'];
    }

    // Consultar almacenes está permitido a los perfiles
    // que necesitan seleccionar uno para sus operaciones.
    if (currentResource === 'warehouses' && httpMethod === 'GET') {
      return [
        'purchases.create',
        'sales.create',
        'adjustments.create',
      ];
    }

    const permissionResources: Record<string, string> = {
      users: 'users',
      roles: 'roles',
      permissions: 'permissions',
      products: 'products',
      categories: 'categories',
      suppliers: 'suppliers',
      inventory: 'inventory',
    };

    const permissionResource = permissionResources[currentResource];

    if (!permissionResource) {
      return [];
    }

    return [`${permissionResource}.${action}`];
  }

  private getResourceFromPath(segments: string[]): string | undefined {
    const apiIndex = segments.indexOf('api');

    if (apiIndex !== -1) {
      return segments[apiIndex + 1];
    }

    return segments[0];
  }
}