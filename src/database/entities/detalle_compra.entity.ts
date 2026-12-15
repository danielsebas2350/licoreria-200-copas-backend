
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('detalle_compra')
export class DetalleCompra {

  @PrimaryGeneratedColumn({
    name: 'id_detalle_compra',
    type: 'bigint',
    unsigned: true,
  })
  id!: string;

  @Column({
    name: 'id_compra',
    type: 'bigint',
    unsigned: true,
  })
  idCompra!: string;

  @Column({
    name: 'id_producto',
    type: 'bigint',
    unsigned: true,
  })
  idProducto!: string;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 3,
  })
  cantidad!: string;

  @Column({
    name: 'costo_unitario',
    type: 'decimal',
    precision: 12,
    scale: 2,
  })
  costoUnitario!: string;

  @Column({
    name: 'nuevo_precio_venta',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
  })
  nuevoPrecioVenta!: string;

  @Column({
    name: 'precio_compra_anterior',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
  })
  precioCompraAnterior!: string;

  @Column({
    name: 'precio_venta_anterior',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
  })
  precioVentaAnterior!: string;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
  })
  subtotal!: string;
}
