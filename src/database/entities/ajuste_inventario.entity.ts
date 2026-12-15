import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity('ajuste_inventario')
export class AjusteInventario {

  @PrimaryGeneratedColumn({
    name: 'id_ajuste',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    name: 'id_almacen',
    type: 'bigint',
    unsigned: true,
  })
  idAlmacen: string;

  @Column({
    name: 'id_usuario',
    type: 'bigint',
    unsigned: true,
  })
  idUsuario: string;

  @CreateDateColumn({
    type: 'datetime',
    nullable: true,
    default: () => 'CURRENT_TIMESTAMP',
  })
  fecha: Date | null;

  @Column({
    type: 'varchar',
    length: 250,
  })
  motivo: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'PENDIENTE',
  })
  estado: string;
}