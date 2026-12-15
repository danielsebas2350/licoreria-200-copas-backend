
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('sucursal')
export class Sucursal {

  @PrimaryGeneratedColumn({
    name: 'id_sucursal',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    type: 'varchar',
    length: 120,
  })
  nombre: string;

  @Column({
    type: 'varchar',
    length: 250,
    nullable: true,
  })
  direccion: string | null;

  @Column({
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  telefono: string | null;

  @Column({
    type: 'boolean',
    default: true,
  })
  activo: boolean;
}
