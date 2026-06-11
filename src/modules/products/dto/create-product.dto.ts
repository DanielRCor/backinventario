import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  IsInt,
  Min,
  IsEnum,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductStatus } from '@prisma/client';

export class CreateProductDto {
  @ApiProperty({ example: 'PROD-001' })
  @IsNotEmpty({ message: 'El código es requerido' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'Laptop HP 15' })
  @IsNotEmpty({ message: 'El nombre es requerido' })
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty({ message: 'La categoría es requerida' })
  @IsUUID('4', { message: 'ID de categoría inválido' })
  categoryId: string;

  @ApiProperty()
  @IsNotEmpty({ message: 'La unidad de medida es requerida' })
  @IsUUID('4', { message: 'ID de unidad de medida inválido' })
  unitOfMeasureId: string;

  @ApiProperty({ example: 1500.0 })
  @IsNotEmpty({ message: 'El precio de compra es requerido' })
  @IsNumber({}, { message: 'El precio de compra debe ser un número' })
  @Min(0, { message: 'El precio de compra no puede ser negativo' })
  purchasePrice: number;

  @ApiProperty({ example: 2000.0 })
  @IsNotEmpty({ message: 'El precio de venta es requerido' })
  @IsNumber({}, { message: 'El precio de venta debe ser un número' })
  @Min(0, { message: 'El precio de venta no puede ser negativo' })
  salePrice: number;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @IsInt({ message: 'El stock mínimo debe ser un número entero' })
  @Min(0)
  minimumStock?: number;

  @ApiPropertyOptional({ example: 'Laptop de 15 pulgadas con 8GB RAM' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;
}
