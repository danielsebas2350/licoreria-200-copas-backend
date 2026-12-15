import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('inventario')
export class Inventario {

  @PrimaryGeneratedColumn({
    name: 'id_inventario',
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

  @Column({
    name: 'stock_actual',
    type: 'decimal',
    precision: 12,
    scale: 3,
    default: 0,
  })
  stockActual: string;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
  })
  updatedAt: Date;
}