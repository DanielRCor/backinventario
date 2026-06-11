import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto';

@Injectable()
export class WarehousesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.warehouse.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const warehouse = await this.prisma.warehouse.findUnique({ where: { id } });
    if (!warehouse) throw new NotFoundException('Almacén no encontrado');
    return warehouse;
  }

  async create(dto: CreateWarehouseDto) {
    const exists = await this.prisma.warehouse.findUnique({
      where: { name: dto.name },
    });
    if (exists)
      throw new ConflictException('Ya existe un almacén con ese nombre');
    return this.prisma.warehouse.create({ data: dto });
  }

  async update(id: string, dto: UpdateWarehouseDto) {
    await this.findOne(id);
    if (dto.name) {
      const exists = await this.prisma.warehouse.findFirst({
        where: { name: dto.name, id: { not: id } },
      });
      if (exists)
        throw new ConflictException('Ya existe un almacén con ese nombre');
    }
    return this.prisma.warehouse.update({ where: { id }, data: dto });
  }

  async getStock(id: string) {
    await this.findOne(id);
    return this.prisma.warehouseStock.findMany({
      where: { warehouseId: id, quantity: { gt: 0 } },
      include: {
        product: {
          select: {
            code: true,
            name: true,
            unitOfMeasure: { select: { abbreviation: true } },
          },
        },
      },
    });
  }
}
