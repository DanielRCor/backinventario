import {
  IsString,
  IsUUID,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsArray,
  ValidateNested,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateGoodsReceiptDetailDto {
  @ApiProperty({ description: 'ID del producto' })
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ description: 'Cantidad esperada (de la orden)' })
  @IsNumber()
  @Min(0.01)
  quantityExpected: number;

  @ApiProperty({ description: 'Cantidad real recibida' })
  @IsNumber()
  @Min(0)
  quantityReceived: number;

  @ApiProperty({ description: 'Observaciones de la partida', required: false })
  @IsString()
  @IsOptional()
  observations?: string;
}

export class CreateGoodsReceiptDto {
  @ApiProperty({ description: 'ID de la orden de compra asociada' })
  @IsUUID()
  @IsNotEmpty()
  purchaseOrderId: string;

  @ApiProperty({ description: 'ID del almacén de destino' })
  @IsUUID()
  @IsNotEmpty()
  warehouseId: string;

  @ApiProperty({ description: 'Fecha de recepción' })
  @IsDateString()
  @IsNotEmpty()
  receiptDate: string;

  @ApiProperty({ description: 'Observaciones generales', required: false })
  @IsString()
  @IsOptional()
  observations?: string;

  @ApiProperty({ description: 'Partidas ingresadas', type: [CreateGoodsReceiptDetailDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateGoodsReceiptDetailDto)
  details: CreateGoodsReceiptDetailDto[];
}
