import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('movimiento_inventario')
export class MovimientoInventario {

  @PrimaryGeneratedColumn({
    name: 'id_movimiento',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    name: 'id_producto',
    type: 'bigint',
    unsigned: true,
  })
  idProducto: string;

  @Column({
    name: 'id_almacen',
    type: 'bigint',
    unsigned: true,
  })
  idAlmacen: string;

  @Index({ unique: true })
  @Column({
    name: 'id_detalle_compra',
    type: 'bigint',
    unsigned: true,
    nullable: true,
  })
  idDetalleCompra: string | null;

  @Index({ unique: true })
  @Column({
    name: 'id_detalle_venta',
    type: 'bigint',
    unsigned: true,
    nullable: true,
  })
  idDetalleVenta: string | null;

  @Index({ unique: true })
  @Column({
    name: 'id_detalle_ajuste',
    type: 'bigint',
    unsigned: true,
    nullable: true,
  })
  idDetalleAjuste: string | null;

  @Column({
    type: 'varchar',
    length: 30,
  })
  tipo: string;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 3,
  })
  cantidad: string;

  @CreateDateColumn({
    type: 'datetime',
    nullable: true,
    default: () => 'CURRENT_TIMESTAMP',
  })
  fecha: Date | null;

  @Column({
    type: 'varchar',
    length: 250,
    nullable: true,
  })
  observacion: string | null;
}