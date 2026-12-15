
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('categoria')
export class Categoria {

  @PrimaryGeneratedColumn({
    name: 'id_categoria',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    name: 'id_categoria_padre',
    type: 'bigint',
    unsigned: true,
    nullable: true,
  })
  idCategoriaPadre: string | null;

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
