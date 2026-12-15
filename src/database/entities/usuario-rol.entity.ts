import {
  Entity,
  Column,
  PrimaryColumn,
} from 'typeorm';

@Entity('usuario_rol')
export class UsuarioRol {

  @PrimaryColumn({
    name: 'id_usuario',
    type: 'bigint',
    unsigned: true,
  })
  idUsuario: string;

  @PrimaryColumn({
    name: 'id_rol',
    type: 'bigint',
    unsigned: true,
  })
  idRol: string;
}