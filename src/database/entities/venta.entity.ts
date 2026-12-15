import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity('venta')
export class Venta {

  @PrimaryGeneratedColumn({
    name: 'id_venta',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    name: 'id_usuario',
    type: 'bigint',
    unsigned: true,
  })
  idUsuario: string;

  @Column({
    name: 'id_almacen',
    type: 'bigint',
    unsigned: true,
  })
  idAlmacen: string;

  @CreateDateColumn({
    type: 'datetime',
    nullable: true,
    default: () => 'CURRENT_TIMESTAMP',
  })
  fecha: Date | null;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
  })
  total: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'PENDIENTE',
  })
  estado: string;
}