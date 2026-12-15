import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('permiso')
export class Permiso {

  @PrimaryGeneratedColumn({
    name: 'id_permiso',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    type: 'varchar',
    length: 80,
    unique: true,
  })
  nombre: string;

  @Column({
    type: 'varchar',
    length: 200,
    nullable: true,
  })
  descripcion: string | null;
}