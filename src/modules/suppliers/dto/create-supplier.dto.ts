import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsEmail,
  Length,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSupplierDto {
  @ApiProperty({ example: '20100130204' })
  @IsNotEmpty({ message: 'El RUC es requerido' })
  @IsString()
  @Length(11, 11, { message: 'El RUC debe tener 11 dígitos' })
  ruc: string;

  @ApiProperty({ example: 'Distribuidora Lima SAC' })
  @IsNotEmpty({ message: 'La razón social es requerida' })
  @IsString()
  businessName: string;

  @ApiPropertyOptional({ example: 'Av. Industrial 456, Lima' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: '01-4567890' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'contacto@distribuidora.pe' })
  @IsOptional()
  @IsEmail({}, { message: 'El correo debe ser válido' })
  email?: string;

  @ApiPropertyOptional({ example: 'Juan Pérez' })
  @IsOptional()
  @IsString()
  contactPerson?: string;
}
