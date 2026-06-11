import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Categoría no encontrada');
    return category;
  }

  async create(dto: CreateCategoryDto) {
    const exists = await this.prisma.category.findUnique({
      where: { name: dto.name },
    });
    if (exists)
      throw new ConflictException('Ya existe una categoría con ese nombre');
    return this.prisma.category.create({ data: dto });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findOne(id);
    if (dto.name) {
      const exists = await this.prisma.category.findFirst({
        where: { name: dto.name, id: { not: id } },
      });
      if (exists)
        throw new ConflictException('Ya existe una categoría con ese nombre');
    }
    return this.prisma.category.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    const hasProducts = await this.prisma.product.count({
      where: { categoryId: id },
    });
    if (hasProducts > 0) {
      throw new ConflictException(
        'No se puede eliminar: tiene productos asociados',
      );
    }
    return this.prisma.category.delete({ where: { id } });
  }
}
