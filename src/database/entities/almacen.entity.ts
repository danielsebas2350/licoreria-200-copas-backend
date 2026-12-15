
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('almacen')
export class Almacen {

  @PrimaryGeneratedColumn({
    name: 'id_almacen',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    name: 'id_sucursal',
    type: 'bigint',
    unsigned: true,
  })
  idSucursal: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  nombre: string;

  @Column({
    type: 'varchar',
    length: 250,
    nullable: true,
  })
  descripcion: string | null;

  @Column({
    type: 'boolean',
    default: true,
  })
  activo: boolean;
}
