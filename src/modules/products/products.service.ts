import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import {
  PaginationDto,
  PaginatedResult,
} from '../../common/dto/pagination.dto';
import { Product } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<Product>> {
    const { page, limit, skip, search } = paginationDto;

    const where = {
      deletedAt: null,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { code: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: { select: { id: true, name: true } },
          unitOfMeasure: {
            select: { id: true, name: true, abbreviation: true },
          },
          warehouseStocks: {
            select: {
              warehouseId: true,
              quantity: true,
            },
          },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, deletedAt: null },
      include: {
        category: true,
        unitOfMeasure: true,
        warehouseStocks: {
          include: { warehouse: { select: { id: true, name: true } } },
        },
      },
    });
    if (!product) throw new NotFoundException('Producto no encontrado');
    return product;
  }

  async create(dto: CreateProductDto) {
    const exists = await this.prisma.product.findUnique({
      where: { code: dto.code },
    });
    if (exists)
      throw new ConflictException('Ya existe un producto con ese código');

    return this.prisma.product.create({
      data: dto,
      include: {
        category: { select: { id: true, name: true } },
        unitOfMeasure: { select: { id: true, name: true, abbreviation: true } },
      },
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.findOne(id);

    if (dto.code) {
      const exists = await this.prisma.product.findFirst({
        where: { code: dto.code, id: { not: id } },
      });
      if (exists)
        throw new ConflictException('Ya existe un producto con ese código');
    }

    return this.prisma.product.update({
      where: { id },
      data: dto,
      include: {
        category: { select: { id: true, name: true } },
        unitOfMeasure: { select: { id: true, name: true, abbreviation: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async search(query: string) {
    return this.prisma.product.findMany({
      where: {
        deletedAt: null,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { code: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 20,
      include: {
        category: { select: { id: true, name: true } },
        unitOfMeasure: { select: { id: true, name: true, abbreviation: true } },
        warehouseStocks: {
          select: {
            warehouseId: true,
            quantity: true,
          },
        },
      },
    });
  }
}
