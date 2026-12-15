import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('producto')
export class Producto {

  @PrimaryGeneratedColumn({
    name: 'id_producto',
    type: 'bigint',
    unsigned: true,
  })
  id: string;

  @Column({
    name: 'id_categoria',
    type: 'bigint',
    unsigned: true,
  })
  idCategoria: string;

  @Index({ unique: true })
  @Column({
    type: 'varchar',
    length: 50,
  })
  codigo: string;

  @Column({
    name: 'codigo_barras',
    type: 'varchar',
    length: 100,
    nullable: true,
    unique: true,
  })
  codigoBarras: string | null;

  @Index()
  @Column({
    type: 'varchar',
    length: 150,
  })
  nombre: string;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  descripcion: string | null;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  marca: string | null;

  @Column({
    name: 'contenido_ml',
    type: 'int',
    unsigned: true,
    nullable: true,
  })
  contenidoMl: number | null;

  @Column({
    name: 'grado_alcohol',
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  gradoAlcohol: string | null;

  @Column({
    name: 'precio_compra',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
  })
  precioCompra: string;

  @Column({
    name: 'precio_venta',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
  })
  precioVenta: string;

  @Column({
    name: 'stock_minimo',
    type: 'decimal',
    precision: 12,
    scale: 3,
    default: 0,
  })
  stockMinimo: string;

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

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
  })
  updatedAt: Date;
}
