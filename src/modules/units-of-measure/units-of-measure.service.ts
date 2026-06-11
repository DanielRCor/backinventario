import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUnitDto } from './dto/create-unit.dto';

@Injectable()
export class UnitsOfMeasureService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.unitOfMeasure.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async create(dto: CreateUnitDto) {
    const exists = await this.prisma.unitOfMeasure.findFirst({
      where: {
        OR: [{ name: dto.name }, { abbreviation: dto.abbreviation }],
      },
    });
    if (exists)
      throw new ConflictException(
        'Ya existe una unidad con ese nombre o abreviatura',
      );
    return this.prisma.unitOfMeasure.create({ data: dto });
  }
}
