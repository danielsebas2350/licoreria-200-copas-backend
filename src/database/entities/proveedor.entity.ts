
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity('proveedor')
export class Proveedor {

  @PrimaryGeneratedColumn({
    name: 'id_proveedor',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    type: 'varchar',
    length: 150,
  })
  nombre: string;

  @Column({
    name: 'nit',
    type: 'varchar',
    length: 30,
    nullable: true,
    unique: true,
  })
  nit: string | null;

  @Column({
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  telefono: string | null;

  @Column({
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  correo: string | null;

  @Column({
    type: 'varchar',
    length: 250,
    nullable: true,
  })
  direccion: string | null;

  @Column({
    type: 'boolean',
    default: true,
  })
  activo: boolean;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
  })
  createdAt: Date;
}
