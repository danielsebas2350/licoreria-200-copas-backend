import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('detalle_venta')
export class DetalleVenta {

  @PrimaryGeneratedColumn({
    name: 'id_detalle_venta',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    name: 'id_venta',
    type: 'bigint',
    unsigned: true,
  })
  idVenta: string;

  @Column({
    name: 'id_producto',
    type: 'bigint',
    unsigned: true,
  })
  idProducto: string;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 3,
  })
  cantidad: string;

  @Column({
    name: 'precio_unitario',
    type: 'decimal',
    precision: 12,
    scale: 2,
  })
  precioUnitario: string;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
  })
  subtotal: string;
}