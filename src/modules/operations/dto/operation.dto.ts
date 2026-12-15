
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize, IsArray, IsIn, IsNotEmpty, IsNumber, IsOptional,
  IsString, MaxLength, Min, ValidateNested,
} from 'class-validator';

export class PurchaseLineDto {
  @Transform(({ value }) => String(value))
  @IsString() @IsNotEmpty()
  idProducto: string;

  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 3 }) @Min(0.001)
  cantidad: number;

  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01)
  costoUnitario: number;

  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01)
  nuevoPrecioVenta: number;
}

export class CreatePurchaseDto {
  @Transform(({ value }) => String(value)) @IsString() @IsNotEmpty()
  idProveedor: string;

  @Transform(({ value }) => String(value)) @IsString() @IsNotEmpty()
  idAlmacen: string;

  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => PurchaseLineDto)
  detalles: PurchaseLineDto[];
}

export class SaleLineDto {
  @Transform(({ value }) => String(value))
  @IsString() @IsNotEmpty()
  idProducto: string;

  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 3 }) @Min(0.001)
  cantidad: number;
}

export class CreateSaleDto {
  @Transform(({ value }) => String(value)) @IsString() @IsNotEmpty()
  idAlmacen: string;

  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => SaleLineDto)
  detalles: SaleLineDto[];
}

export class AdjustmentLineDto {
  @Transform(({ value }) => String(value)) @IsString() @IsNotEmpty()
  idProducto: string;

  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 3 }) @Min(0.001)
  cantidad: number;

  @IsString() @IsIn(['ENTRADA', 'SALIDA'])
  tipo: 'ENTRADA' | 'SALIDA';
}

export class CreateAdjustmentDto {
  @Transform(({ value }) => String(value)) @IsString() @IsNotEmpty()
  idAlmacen: string;

  @IsString() @IsNotEmpty() @MaxLength(250)
  motivo: string;

  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => AdjustmentLineDto)
  detalles: AdjustmentLineDto[];
}
