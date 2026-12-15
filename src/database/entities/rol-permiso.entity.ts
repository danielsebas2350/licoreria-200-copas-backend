import {
  Entity,
  PrimaryColumn,
} from 'typeorm';

@Entity('rol_permiso')
export class RolPermiso {

  @PrimaryColumn({
    name: 'id_rol',
    type: 'bigint',
    unsigned: true,
  })
  idRol: string;

  @PrimaryColumn({
    name: 'id_permiso',
    type: 'bigint',
    unsigned: true,
  })
  idPermiso: string;
}