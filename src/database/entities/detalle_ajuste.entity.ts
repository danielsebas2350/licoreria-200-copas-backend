import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('detalle_ajuste')
export class DetalleAjuste {

  @PrimaryGeneratedColumn({
    name: 'id_detalle_ajuste',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    name: 'id_ajuste',
    type: 'bigint',
    unsigned: true,
  })
  idAjuste: string;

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
    type: 'varchar',
    length: 20,
  })
  tipo: string;
}