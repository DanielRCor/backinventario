import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsEmail,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DocumentType } from '@prisma/client';

export class CreateCustomerDto {
  @ApiProperty({ enum: DocumentType, example: 'DNI' })
  @IsNotEmpty({ message: 'El tipo de documento es requerido' })
  @IsEnum(DocumentType, { message: 'Tipo de documento inválido' })
  documentType: DocumentType;

  @ApiProperty({ example: '12345678' })
  @IsNotEmpty({ message: 'El número de documento es requerido' })
  @IsString()
  documentNumber: string;

  @ApiProperty({ example: 'Juan Pérez García' })
  @IsNotEmpty({ message: 'La razón social es requerida' })
  @IsString()
  businessName: string;

  @ApiPropertyOptional({ example: 'Av. Arequipa 123, Lima' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: '987654321' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'juan@gmail.com' })
  @IsOptional()
  @IsEmail({}, { message: 'El correo debe ser válido' })
  email?: string;
}
