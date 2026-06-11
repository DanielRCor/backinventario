import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { InvoiceType } from '@prisma/client';

export class CreateInvoiceDetailDto {
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  quantity: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  unitPrice: number;
}

export class CreateInvoiceDto {
  @IsEnum(InvoiceType)
  @IsNotEmpty()
  type: InvoiceType;

  @IsUUID()
  @IsNotEmpty()
  customerId: string;

  @IsUUID()
  @IsNotEmpty()
  warehouseId: string;

  @IsString()
  @IsOptional()
  observations?: string;

  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceDetailDto)
  @IsNotEmpty()
  details: CreateInvoiceDetailDto[];
}
