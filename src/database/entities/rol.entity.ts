import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('rol')
export class Rol {

  @PrimaryGeneratedColumn({
    name: 'id_rol',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    type: 'varchar',
    length: 50,
    unique: true,
  })
  nombre: string;

  @Column({
    type: 'varchar',
    length: 200,
    nullable: true,
  })
  descripcion: string | null;

  @Column({
    type: 'boolean',
    nullable: true,
    default: true,
  })
  activo: boolean | null;
}