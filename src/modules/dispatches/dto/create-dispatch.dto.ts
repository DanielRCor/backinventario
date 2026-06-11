import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDispatchDto {
  @ApiProperty({ description: 'ID de la factura asociada' })
  @IsUUID()
  @IsNotEmpty()
  invoiceId: string;

  @ApiProperty({ description: 'Fecha de despacho' })
  @IsDateString()
  @IsNotEmpty()
  dispatchDate: string;

  @ApiProperty({ description: 'Nombre del transportista', required: false })
  @IsString()
  @IsOptional()
  transportistName?: string;

  @ApiProperty({ description: 'Placa del transporte', required: false })
  @IsString()
  @IsOptional()
  transportistPlate?: string;

  @ApiProperty({ description: 'Persona responsable', required: false })
  @IsString()
  @IsOptional()
  responsiblePerson?: string;

  @ApiProperty({ description: 'Dirección de entrega', required: false })
  @IsString()
  @IsOptional()
  deliveryAddress?: string;

  @ApiProperty({ description: 'Observaciones', required: false })
  @IsString()
  @IsOptional()
  observations?: string;
}
