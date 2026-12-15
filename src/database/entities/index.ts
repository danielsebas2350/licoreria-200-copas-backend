import { Rol } from './rol.entity';
import { Usuario } from './usuario.entity';
import { Permiso } from './permiso.entity';
import { UsuarioRol } from './usuario-rol.entity';
import { RolPermiso } from './rol-permiso.entity';
import { Categoria } from './categoria.entity';
import { Producto } from './producto.entity';
import { Proveedor } from './proveedor.entity';
import { Sucursal } from './sucursal.entity';
import { Almacen } from './almacen.entity';
import { Inventario } from './inventario.entity';
import { Compra } from './compra.entity';
import { DetalleCompra } from './detalle_compra.entity';
import { Venta } from './venta.entity';
import { DetalleVenta } from './detalle_venta.entity';
import { AjusteInventario } from './ajuste_inventario.entity';
import { DetalleAjuste } from './detalle_ajuste.entity';
import { MovimientoInventario } from './movimiento_inventario.entity';

// Las 18 entidades reales de licoreria_200_copas.
export const entities = [
  Rol, Usuario, Permiso, UsuarioRol, RolPermiso,
  Categoria, Producto, Proveedor, Sucursal, Almacen,
  Inventario, Compra, DetalleCompra, Venta, DetalleVenta,
  AjusteInventario, DetalleAjuste, MovimientoInventario,
];
