import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Producto } from '../../database/entities/producto.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

@Injectable()
export class ProductsService {

  constructor(
    @InjectRepository(Producto)
    private repo: Repository<Producto>,
  ) {}

  // Lista productos activos con paginación.
  async findAll(q: PaginationQueryDto) {

    const [data, total] = await this.repo.findAndCount({
      where: { activo: true },
      order: { id: 'DESC' },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    });

    return {
      data,
      meta: {
        total,
        page: q.page,
        limit: q.limit,
        pages: Math.ceil(total / q.limit),
      },
    };
  }

  // Busca un producto por ID.
  async findOne(id: string) {

    const p = await this.repo.findOne({
      where: { id },
    });

    if (!p) {
      throw new NotFoundException('Producto no encontrado');
    }

    return p;
  }

  // Crea un producto sin precios.
  // Los precios iniciales se establecen desde Compras.
  async create(dto: CreateProductDto) {

    const producto = this.repo.create({
      ...dto,

      idCategoria: String(dto.idCategoria),

      gradoAlcohol:
        dto.gradoAlcohol !== undefined
          ? String(dto.gradoAlcohol)
          : null,

      precioCompra: '0.00',
      precioVenta: '0.00',

      stockMinimo:
        dto.stockMinimo !== undefined && dto.stockMinimo !== null
          ? String(dto.stockMinimo)
          : '0',
    });

    try {

      return await this.repo.save(producto);

    } catch (e: any) {

      if (e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          'Código o código de barras duplicado',
        );
      }

      throw e;
    }
  }

  // Actualiza datos generales sin modificar precios.
  async update(id: string, dto: UpdateProductDto) {

    const p = await this.findOne(id);

    Object.assign(p, {
      ...dto,

      idCategoria:
        dto.idCategoria !== undefined
          ? String(dto.idCategoria)
          : p.idCategoria,

      gradoAlcohol:
        dto.gradoAlcohol !== undefined
          ? (dto.gradoAlcohol === null ? null : String(dto.gradoAlcohol))
          : p.gradoAlcohol,

      stockMinimo:
        dto.stockMinimo !== undefined
          ? (dto.stockMinimo === null ? '0' : String(dto.stockMinimo))
          : p.stockMinimo,
    });

    try {

      return await this.repo.save(p);

    } catch (e: any) {

      if (e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Código duplicado');
      }

      throw e;
    }
  }

  // Desactiva sin borrar el historial relacionado.
  async remove(id: string) {

    const p = await this.findOne(id);

    p.activo = false;

    await this.repo.save(p);

    return {
      message: 'Producto desactivado',
    };
  }
}