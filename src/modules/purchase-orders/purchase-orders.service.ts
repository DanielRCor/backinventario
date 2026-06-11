import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';
import {
  PaginationDto,
  PaginatedResult,
} from '../../common/dto/pagination.dto';
import { PurchaseOrderStatus, Prisma } from '@prisma/client';

@Injectable()
export class PurchaseOrdersService {
  constructor(private readonly prisma: PrismaService) { }

  async findAll(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<any>> {
    const { page, limit, skip, search } = paginationDto;

    const where: Prisma.PurchaseOrderWhereInput = {
      ...(search && {
        OR: [
          { orderNumber: { contains: search, mode: 'insensitive' } },
          { supplier: { businessName: { contains: search, mode: 'insensitive' } } },
          { supplier: { ruc: { contains: search } } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.purchaseOrder.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          supplier: { select: { id: true, businessName: true, ruc: true } },
          creator: { select: { id: true, fullName: true } },
        },
      }),
      this.prisma.purchaseOrder.count({ where }),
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
    const order = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        creator: { select: { id: true, fullName: true, username: true } },
        details: {
          include: {
            product: {
              select: {
                id: true,
                code: true,
                name: true,
                purchasePrice: true,
                unitOfMeasure: { select: { name: true, abbreviation: true } },
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Orden de compra no encontrada');
    }

    return order;
  }

  async create(dto: CreatePurchaseOrderDto, userId: string) {
    const count = await this.prisma.purchaseOrder.count();
    const orderNumber = `OC-${String(count + 1).padStart(6, '0')}`;

    let subtotal = 0;
    const detailsData = dto.details.map((detail) => {
      const lineSubtotal = Number(detail.quantity) * Number(detail.unitPrice);
      subtotal += lineSubtotal;
      return {
        productId: detail.productId,
        quantity: new Prisma.Decimal(detail.quantity),
        unitPrice: new Prisma.Decimal(detail.unitPrice),
        subtotal: new Prisma.Decimal(lineSubtotal),
      };
    });

    const igv = subtotal * 0.18;
    const total = subtotal + igv;

    return this.prisma.purchaseOrder.create({
      data: {
        orderNumber,
        orderDate: new Date(dto.orderDate),
        supplier: { connect: { id: dto.supplierId } },
        observations: dto.observations,
        subtotal: new Prisma.Decimal(subtotal),
        igv: new Prisma.Decimal(igv),
        total: new Prisma.Decimal(total),
        creator: { connect: { id: userId } },
        status: PurchaseOrderStatus.DRAFT,
        details: {
          create: detailsData,
        },
      },
      include: {
        supplier: true,
        details: true,
      },
    });
  }

  async update(id: string, dto: UpdatePurchaseOrderDto) {
    const order = await this.findOne(id);

    if (order.status !== PurchaseOrderStatus.DRAFT) {
      throw new BadRequestException(
        'Solo se pueden editar órdenes de compra en estado borrador (DRAFT)',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      let updateData: Prisma.PurchaseOrderUpdateInput = {};

      if (dto.supplierId) {
        updateData.supplier = { connect: { id: dto.supplierId } };
      }

      if (dto.orderDate) updateData.orderDate = new Date(dto.orderDate);
      if (dto.observations !== undefined) updateData.observations = dto.observations;

      if (dto.details && dto.details.length > 0) {
        await tx.purchaseOrderDetail.deleteMany({
          where: { purchaseOrderId: id },
        });

        let subtotal = 0;
        const detailsData = dto.details.map((detail) => {
          const lineSubtotal = Number(detail.quantity) * Number(detail.unitPrice);
          subtotal += lineSubtotal;
          return {
            productId: detail.productId,
            quantity: new Prisma.Decimal(detail.quantity),
            unitPrice: new Prisma.Decimal(detail.unitPrice),
            subtotal: new Prisma.Decimal(lineSubtotal),
          };
        });

        const igv = subtotal * 0.18;
        const total = subtotal + igv;

        updateData.subtotal = new Prisma.Decimal(subtotal);
        updateData.igv = new Prisma.Decimal(igv);
        updateData.total = new Prisma.Decimal(total);
        updateData.details = {
          create: detailsData,
        };
      }

      return tx.purchaseOrder.update({
        where: { id },
        data: updateData,
        include: {
          supplier: true,
          details: true,
        },
      });
    });
  }

  async approve(id: string) {
    const order = await this.findOne(id);
    if (order.status !== PurchaseOrderStatus.DRAFT) {
      throw new BadRequestException(
        'Solo se pueden aprobar órdenes de compra en estado borrador (DRAFT)',
      );
    }

    return this.prisma.purchaseOrder.update({
      where: { id },
      data: { status: PurchaseOrderStatus.APPROVED },
    });
  }

  async cancel(id: string) {
    const order = await this.findOne(id);
    if (order.status === PurchaseOrderStatus.RECEIVED) {
      throw new BadRequestException(
        'No se puede anular una orden de compra que ya ha sido recibida',
      );
    }
    if (order.status === PurchaseOrderStatus.CANCELLED) {
      throw new BadRequestException('La orden de compra ya está anulada');
    }

    return this.prisma.purchaseOrder.update({
      where: { id },
      data: { status: PurchaseOrderStatus.CANCELLED },
    });
  }
}
