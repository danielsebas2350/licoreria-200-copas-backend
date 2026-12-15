
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';

import { Usuario } from '../../database/entities/usuario.entity';
import { Proveedor } from '../../database/entities/proveedor.entity';
import { Almacen } from '../../database/entities/almacen.entity';
import { Producto } from '../../database/entities/producto.entity';
import { Inventario } from '../../database/entities/inventario.entity';
import { Compra } from '../../database/entities/compra.entity';
import { DetalleCompra } from '../../database/entities/detalle_compra.entity';
import { Venta } from '../../database/entities/venta.entity';
import { DetalleVenta } from '../../database/entities/detalle_venta.entity';
import { AjusteInventario } from '../../database/entities/ajuste_inventario.entity';
import { DetalleAjuste } from '../../database/entities/detalle_ajuste.entity';
import { MovimientoInventario } from '../../database/entities/movimiento_inventario.entity';

import {
  CreatePurchaseDto,
  CreateSaleDto,
  CreateAdjustmentDto,
} from './dto/operation.dto';

@Injectable()
export class OperationsService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  private async assertActiveUser(manager: EntityManager, userId: string) {
    const user = await manager
      .getRepository(Usuario)
      .findOneBy({ id: userId, activo: true });

    if (!user) {
      throw new NotFoundException(
        'Usuario autenticado no encontrado o inactivo',
      );
    }
  }

  private async getActiveWarehouse(manager: EntityManager, id: string) {
    const warehouse = await manager
      .getRepository(Almacen)
      .findOneBy({ id });

    if (!warehouse || !warehouse.activo) {
      throw new NotFoundException('Almacén no encontrado o inactivo');
    }

    return warehouse;
  }

  private async getActiveProduct(manager: EntityManager, id: string) {
    const product = await manager
      .getRepository(Producto)
      .findOneBy({ id });

    if (!product || !product.activo) {
      throw new NotFoundException(
        `Producto ${id} no encontrado o inactivo`,
      );
    }

    return product;
  }

  private async getInventory(
    manager: EntityManager,
    productId: string,
    warehouseId: string,
  ) {
    const repo = manager.getRepository(Inventario);

    let row = await repo
      .createQueryBuilder('i')
      .setLock('pessimistic_write')
      .where(
        'i.idProducto = :productId AND i.idAlmacen = :warehouseId',
        { productId, warehouseId },
      )
      .getOne();

    if (!row) {
      row = repo.create({
        idProducto: productId,
        idAlmacen: warehouseId,
        stockActual: '0.000',
      });

      row = await repo.save(row);
    }

    return row;
  }

  private money(value: number) {
    if (!Number.isFinite(value) || value < 0) {
      throw new BadRequestException('Importe inválido');
    }

    return value.toFixed(2);
  }

  private quantity(value: number) {
    if (!Number.isFinite(value) || value <= 0) {
      throw new BadRequestException(
        'La cantidad debe ser mayor que cero',
      );
    }

    return value.toFixed(3);
  }

  // REGISTRAR COMPRA
  async createPurchase(dto: CreatePurchaseDto, userId: string) {
    return this.dataSource.transaction(async (manager) => {
      const user = await manager
        .getRepository(Usuario)
        .findOneBy({ id: userId, activo: true });

      if (!user) {
        throw new NotFoundException(
          'Usuario autenticado no encontrado o inactivo',
        );
      }

      const supplier = await manager
        .getRepository(Proveedor)
        .findOneBy({
          id: dto.idProveedor,
          activo: true,
        });

      if (!supplier) {
        throw new NotFoundException(
          'Proveedor no encontrado o inactivo',
        );
      }

      await this.getActiveWarehouse(manager, dto.idAlmacen);

      let total = 0;

      const purchase = await manager
        .getRepository(Compra)
        .save(
          manager.getRepository(Compra).create({
            idProveedor: dto.idProveedor,
            idUsuario: userId,
            idAlmacen: dto.idAlmacen,
            total: '0.00',
            estado: 'CONFIRMADA',
          }),
        );

      const details: DetalleCompra[] = [];

      for (const line of dto.detalles) {
        // Bloquear el producto mientras se actualizan sus precios.
        const product = await manager
          .getRepository(Producto)
          .findOne({
            where: {
              id: line.idProducto,
              activo: true,
            },
            lock: {
              mode: 'pessimistic_write',
            },
          });

        if (!product) {
          throw new NotFoundException(
            `Producto ${line.idProducto} no encontrado o inactivo`,
          );
        }

        const qty = this.quantity(line.cantidad);
        const unit = this.money(line.costoUnitario);
        const salePrice = this.money(line.nuevoPrecioVenta);

        if (Number(salePrice) <= 0) {
          throw new BadRequestException(
            `El precio de venta de ${product.nombre} debe ser mayor que cero`,
          );
        }

        // Guardar los precios que tenía el producto antes de la compra.
        const previousPurchasePrice = this.money(
          Number(product.precioCompra),
        );

        const previousSalePrice = this.money(
          Number(product.precioVenta),
        );

        const subtotal = Number(qty) * Number(unit);
        total += subtotal;

        const detail = await manager
          .getRepository(DetalleCompra)
          .save(
            manager.getRepository(DetalleCompra).create({
              idCompra: purchase.id,
              idProducto: line.idProducto,
              cantidad: qty,
              costoUnitario: unit,
              nuevoPrecioVenta: salePrice,
              precioCompraAnterior: previousPurchasePrice,
              precioVentaAnterior: previousSalePrice,
              subtotal: this.money(subtotal),
            }),
          );

        details.push(detail);

        // Actualizar los precios actuales del producto.
        product.precioCompra = unit;
        product.precioVenta = salePrice;

        await manager.getRepository(Producto).save(product);

        // Actualizar existencias.
        const stock = await this.getInventory(
          manager,
          line.idProducto,
          dto.idAlmacen,
        );

        stock.stockActual = (
          Number(stock.stockActual) + Number(qty)
        ).toFixed(3);

        await manager.getRepository(Inventario).save(stock);

        // Registrar movimiento de entrada.
        await manager
          .getRepository(MovimientoInventario)
          .save(
            manager.getRepository(MovimientoInventario).create({
              idProducto: line.idProducto,
              idAlmacen: dto.idAlmacen,
              idDetalleCompra: detail.id,
              idDetalleVenta: null,
              idDetalleAjuste: null,
              tipo: 'ENTRADA_COMPRA',
              cantidad: qty,
              observacion: `Compra ${purchase.id}`,
            }),
          );
      }

      purchase.total = this.money(total);

      await manager.getRepository(Compra).save(purchase);

      return {
        ...purchase,
        detalles: details,
      };
    });
  }

  // REGISTRAR VENTA
  async createSale(dto: CreateSaleDto, userId: string) {
    return this.dataSource.transaction(async (manager) => {
      const user = await manager
        .getRepository(Usuario)
        .findOneBy({ id: userId, activo: true });

      if (!user) {
        throw new NotFoundException(
          'Usuario autenticado no encontrado o inactivo',
        );
      }

      await this.getActiveWarehouse(manager, dto.idAlmacen);

      let total = 0;

      const sale = await manager
        .getRepository(Venta)
        .save(
          manager.getRepository(Venta).create({
            idUsuario: userId,
            idAlmacen: dto.idAlmacen,
            total: '0.00',
            estado: 'CONFIRMADA',
          }),
        );

      const details: DetalleVenta[] = [];

      for (const line of dto.detalles) {
        const product = await this.getActiveProduct(
          manager,
          line.idProducto,
        );

        const qty = this.quantity(line.cantidad);
        const currentPrice = Number(product.precioVenta);

        if (!Number.isFinite(currentPrice) || currentPrice <= 0) {
          throw new BadRequestException(
            `El producto ${product.nombre} aún no tiene un precio de venta. Registre una compra primero.`,
          );
        }

        // La venta siempre utiliza el precio vigente del producto.
        const unit = this.money(currentPrice);

        const stock = await this.getInventory(
          manager,
          line.idProducto,
          dto.idAlmacen,
        );

        if (Number(stock.stockActual) < Number(qty)) {
          throw new BadRequestException(
            `Stock insuficiente para ${product.nombre}. Disponible: ${stock.stockActual}`,
          );
        }

        const subtotal = Number(qty) * Number(unit);
        total += subtotal;

        const detail = await manager
          .getRepository(DetalleVenta)
          .save(
            manager.getRepository(DetalleVenta).create({
              idVenta: sale.id,
              idProducto: line.idProducto,
              cantidad: qty,
              precioUnitario: unit,
              subtotal: this.money(subtotal),
            }),
          );

        details.push(detail);

        stock.stockActual = (
          Number(stock.stockActual) - Number(qty)
        ).toFixed(3);

        await manager.getRepository(Inventario).save(stock);

        await manager
          .getRepository(MovimientoInventario)
          .save(
            manager.getRepository(MovimientoInventario).create({
              idProducto: line.idProducto,
              idAlmacen: dto.idAlmacen,
              idDetalleCompra: null,
              idDetalleVenta: detail.id,
              idDetalleAjuste: null,
              tipo: 'SALIDA_VENTA',
              cantidad: qty,
              observacion: `Venta ${sale.id}`,
            }),
          );
      }

      sale.total = this.money(total);

      await manager.getRepository(Venta).save(sale);

      return {
        ...sale,
        detalles: details,
      };
    });
  }

  // REGISTRAR AJUSTE DE INVENTARIO
  async createAdjustment(
    dto: CreateAdjustmentDto,
    userId: string,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const user = await manager
        .getRepository(Usuario)
        .findOneBy({ id: userId, activo: true });

      if (!user) {
        throw new NotFoundException(
          'Usuario autenticado no encontrado o inactivo',
        );
      }

      await this.getActiveWarehouse(manager, dto.idAlmacen);

      const adjustment = await manager
        .getRepository(AjusteInventario)
        .save(
          manager.getRepository(AjusteInventario).create({
            idAlmacen: dto.idAlmacen,
            idUsuario: userId,
            motivo: dto.motivo,
            estado: 'APLICADO',
          }),
        );

      const details: DetalleAjuste[] = [];

      for (const line of dto.detalles) {
        const product = await this.getActiveProduct(
          manager,
          line.idProducto,
        );

        const qty = this.quantity(line.cantidad);

        const stock = await this.getInventory(
          manager,
          line.idProducto,
          dto.idAlmacen,
        );

        if (
          line.tipo === 'SALIDA' &&
          Number(stock.stockActual) < Number(qty)
        ) {
          throw new BadRequestException(
            `Stock insuficiente para ajustar ${product.nombre}. Disponible: ${stock.stockActual}`,
          );
        }

        const detail = await manager
          .getRepository(DetalleAjuste)
          .save(
            manager.getRepository(DetalleAjuste).create({
              idAjuste: adjustment.id,
              idProducto: line.idProducto,
              cantidad: qty,
              tipo: line.tipo,
            }),
          );

        details.push(detail);

        stock.stockActual = (
          Number(stock.stockActual) +
          (line.tipo === 'ENTRADA'
            ? Number(qty)
            : -Number(qty))
        ).toFixed(3);

        await manager.getRepository(Inventario).save(stock);

        await manager
          .getRepository(MovimientoInventario)
          .save(
            manager.getRepository(MovimientoInventario).create({
              idProducto: line.idProducto,
              idAlmacen: dto.idAlmacen,
              idDetalleCompra: null,
              idDetalleVenta: null,
              idDetalleAjuste: detail.id,
              tipo:
                line.tipo === 'ENTRADA'
                  ? 'AJUSTE_ENTRADA'
                  : 'AJUSTE_SALIDA',
              cantidad: qty,
              observacion: dto.motivo,
            }),
          );
      }

      return {
        ...adjustment,
        detalles: details,
      };
    });
  }

  // ANULAR COMPRA
  async cancelPurchase(id: string, userId: string) {
    return this.dataSource.transaction(async (manager) => {
      await this.assertActiveUser(manager, userId);

      const purchase = await manager
        .getRepository(Compra)
        .findOneBy({ id });

      if (!purchase) {
        throw new NotFoundException('Compra no encontrada');
      }

      if (purchase.estado === 'ANULADA') {
        throw new BadRequestException(
          'La compra ya está anulada',
        );
      }

      const details = await manager
        .getRepository(DetalleCompra)
        .findBy({ idCompra: id });

      // Revertir primero los detalles más recientes.
      details.sort(
        (a, b) => Number(b.id) - Number(a.id),
      );

      for (const detail of details) {
        const stock = await this.getInventory(
          manager,
          detail.idProducto,
          purchase.idAlmacen,
        );

        if (Number(stock.stockActual) < Number(detail.cantidad)) {
          throw new BadRequestException(
            `No se puede anular la compra: stock insuficiente para revertir el producto ${detail.idProducto}`,
          );
        }

        stock.stockActual = (
          Number(stock.stockActual) - Number(detail.cantidad)
        ).toFixed(3);

        await manager.getRepository(Inventario).save(stock);

        await manager
          .getRepository(MovimientoInventario)
          .save(
            manager.getRepository(MovimientoInventario).create({
              idProducto: detail.idProducto,
              idAlmacen: purchase.idAlmacen,
              idDetalleCompra: null,
              idDetalleVenta: null,
              idDetalleAjuste: null,
              tipo: 'ANULACION_COMPRA',
              cantidad: detail.cantidad,
              observacion: `Anulación de compra ${id}`,
            }),
          );

        // Comprobar si existe una compra confirmada posterior
        // que haya modificado el precio de este producto.
        const laterPurchase = await manager
          .getRepository(DetalleCompra)
          .createQueryBuilder('dc')
          .innerJoin(
            Compra,
            'c',
            'c.id = dc.idCompra',
          )
          .where('dc.idProducto = :productId', {
            productId: detail.idProducto,
          })
          .andWhere('c.estado = :status', {
            status: 'CONFIRMADA',
          })
          .andWhere('c.id > :purchaseId', {
            purchaseId: id,
          })
          .getOne();

        if (!laterPurchase) {
          const product = await manager
            .getRepository(Producto)
            .findOne({
              where: {
                id: detail.idProducto,
              },
              lock: {
                mode: 'pessimistic_write',
              },
            });

          if (product) {
            product.precioCompra = detail.precioCompraAnterior;
            product.precioVenta = detail.precioVentaAnterior;

            await manager
              .getRepository(Producto)
              .save(product);
          }
        }
      }

      purchase.estado = 'ANULADA';

      await manager
        .getRepository(Compra)
        .save(purchase);

      return {
        message:
          'Compra anulada, existencias revertidas y precios restaurados cuando correspondía',
        id,
      };
    });
  }

  // ANULAR VENTA
  async cancelSale(id: string, userId: string) {
    return this.dataSource.transaction(async (manager) => {
      await this.assertActiveUser(manager, userId);

      const sale = await manager
        .getRepository(Venta)
        .findOneBy({ id });

      if (!sale) {
        throw new NotFoundException('Venta no encontrada');
      }

      if (sale.estado === 'ANULADA') {
        throw new BadRequestException(
          'La venta ya está anulada',
        );
      }

      const details = await manager
        .getRepository(DetalleVenta)
        .findBy({ idVenta: id });

      for (const detail of details) {
        const stock = await this.getInventory(
          manager,
          detail.idProducto,
          sale.idAlmacen,
        );

        stock.stockActual = (
          Number(stock.stockActual) + Number(detail.cantidad)
        ).toFixed(3);

        await manager.getRepository(Inventario).save(stock);

        await manager
          .getRepository(MovimientoInventario)
          .save(
            manager.getRepository(MovimientoInventario).create({
              idProducto: detail.idProducto,
              idAlmacen: sale.idAlmacen,
              idDetalleCompra: null,
              idDetalleVenta: null,
              idDetalleAjuste: null,
              tipo: 'ANULACION_VENTA',
              cantidad: detail.cantidad,
              observacion: `Anulación de venta ${id}`,
            }),
          );
      }

      sale.estado = 'ANULADA';

      await manager.getRepository(Venta).save(sale);

      return {
        message: 'Venta anulada y existencias restituidas',
        id,
      };
    });
  }

  // ANULAR AJUSTE
  async cancelAdjustment(id: string, userId: string) {
    return this.dataSource.transaction(async (manager) => {
      await this.assertActiveUser(manager, userId);

      const adjustment = await manager
        .getRepository(AjusteInventario)
        .findOneBy({ id });

      if (!adjustment) {
        throw new NotFoundException('Ajuste no encontrado');
      }

      if (adjustment.estado === 'ANULADA') {
        throw new BadRequestException(
          'El ajuste ya está anulado',
        );
      }

      const details = await manager
        .getRepository(DetalleAjuste)
        .findBy({ idAjuste: id });

      for (const detail of details) {
        const stock = await this.getInventory(
          manager,
          detail.idProducto,
          adjustment.idAlmacen,
        );

        const delta =
          detail.tipo === 'ENTRADA'
            ? -Number(detail.cantidad)
            : Number(detail.cantidad);

        if (Number(stock.stockActual) + delta < 0) {
          throw new BadRequestException(
            `No se puede anular el ajuste: stock insuficiente para el producto ${detail.idProducto}`,
          );
        }

        stock.stockActual = (
          Number(stock.stockActual) + delta
        ).toFixed(3);

        await manager.getRepository(Inventario).save(stock);

        await manager
          .getRepository(MovimientoInventario)
          .save(
            manager.getRepository(MovimientoInventario).create({
              idProducto: detail.idProducto,
              idAlmacen: adjustment.idAlmacen,
              idDetalleCompra: null,
              idDetalleVenta: null,
              idDetalleAjuste: null,
              tipo: 'ANULACION_AJUSTE',
              cantidad: detail.cantidad,
              observacion: `Anulación de ajuste ${id}`,
            }),
          );
      }

      adjustment.estado = 'ANULADA';

      await manager
        .getRepository(AjusteInventario)
        .save(adjustment);

      return {
        message: 'Ajuste anulado y existencias revertidas',
        id,
      };
    });
  }
}
