import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';

import { entities } from './database/entities';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PermissionsGuard } from './common/guards/permissions.guard';

import { AuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';
import { ProductsModule } from './modules/products/products.module';
import { CategoriaModule } from './modules/categories/categories.module';
import { InventarioModule } from './modules/inventory/inventory.module';
import { ProveedorModule } from './modules/suppliers/suppliers.module';
import { ManagementModule } from './modules/management/management.module';
import { OperationsModule } from './modules/operations/operations.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService): TypeOrmModuleOptions => {
        const sslEnabled =
          config.get<string>('DB_SSL') === 'true';

        return {
          type: 'mysql',
          host: config.get<string>('DB_HOST', 'localhost'),
          port: Number(config.get<string>('DB_PORT', '3306')),
          username: config.get<string>('DB_USERNAME', 'root'),
          password: config.get<string>('DB_PASSWORD', ''),
          database: config.get<string>(
            'DB_DATABASE',
            'licoreria_200_copas',
          ),
          entities,
          synchronize: false,
          logging: config.get<string>('DB_LOGGING') === 'true',
          charset: 'utf8mb4',

          ...(sslEnabled
            ? {
                ssl: {
                  minVersion: 'TLSv1.2' as const,
                },
              }
            : {}),
        };
      },
    }),

    AuthModule,
    HealthModule,
    ProductsModule,
    CategoriaModule,
    ProveedorModule,
    InventarioModule,
    ManagementModule,
    OperationsModule,
  ],

  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard,
    },
  ],
})
export class AppModule {}