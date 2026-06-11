import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateGoodsReceiptDto } from './dto/create-goods-receipt.dto';
import {
  PaginationDto,
  PaginatedResult,
} from '../../common/dto/pagination.dto';
import { GoodsReceipt, PurchaseOrderStatus, StockMovementType, Prisma } from '@prisma/client';

@Injectable()
export class GoodsReceiptsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<any>> {
    const { page, limit, skip, search } = paginationDto;

    const where: Prisma.GoodsReceiptWhereInput = {
      ...(search && {
        OR: [
          { receiptNumber: { contains: search, mode: 'insensitive' } },
          { purchaseOrder: { orderNumber: { contains: search, mode: 'insensitive' } } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.goodsReceipt.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          purchaseOrder: { select: { id: true, orderNumber: true } },
          receiver: { select: { id: true, fullName: true } },
          warehouse: { select: { id: true, name: true } },
        },
      }),
      this.prisma.goodsReceipt.count({ where }),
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
    const receipt = await this.prisma.goodsReceipt.findUnique({
      where: { id },
      include: {
        purchaseOrder: {
          select: { id: true, orderNumber: true, orderDate: true, supplier: { select: { businessName: true } } },
        },
        receiver: { select: { id: true, fullName: true } },
        warehouse: { select: { id: true, name: true } },
        details: {
          include: {
            product: { select: { id: true, code: true, name: true } },
          },
        },
      },
    });

    if (!receipt) {
      throw new NotFoundException('Nota de ingreso no encontrada');
    }

    return receipt;
  }

  async create(dto: CreateGoodsReceiptDto, userId: string) {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id: dto.purchaseOrderId },
      include: { details: true },
    });

    if (!po) {
      throw new NotFoundException('Orden de compra no encontrada');
    }

    if (po.status !== PurchaseOrderStatus.APPROVED) {
      throw new BadRequestException(
        'Solo se puede recibir mercadería de una orden de compra aprobada (APPROVED)',
      );
    }

    // Generar número de nota de ingreso
    const count = await this.prisma.goodsReceipt.count();
    const receiptNumber = `NI-${String(count + 1).padStart(6, '0')}`;

    return this.prisma.$transaction(async (tx) => {
      // 1. Crear el GoodsReceipt
      const goodsReceipt = await tx.goodsReceipt.create({
        data: {
          receiptNumber,
          purchaseOrderId: dto.purchaseOrderId,
          receiptDate: new Date(dto.receiptDate),
          observations: dto.observations,
          receivedBy: userId,
          warehouseId: dto.warehouseId,
          details: {
            create: dto.details.map((detail) => ({
              productId: detail.productId,
              quantityExpected: new Prisma.Decimal(detail.quantityExpected),
              quantityReceived: new Prisma.Decimal(detail.quantityReceived),
              observations: detail.observations,
            })),
          },
        },
      });

      const stockMovements: Prisma.StockMovementCreateManyInput[] = [];

      // 2. Procesar stock y kardex para cada producto
      for (const item of dto.details) {
        if (item.quantityReceived <= 0) continue; // Si no se recibió nada de este producto, omitir actualización de stock

        // Obtener stock actual en este almacén
        let currentStock = await tx.warehouseStock.findUnique({
          where: {
            warehouseId_productId: {
              warehouseId: dto.warehouseId,
              productId: item.productId,
            },
          },
        });

        const previousStockQty = currentStock ? Number(currentStock.quantity) : 0;
        const newStockQty = previousStockQty + item.quantityReceived;

        // Upsert de stock
        if (currentStock) {
          await tx.warehouseStock.update({
            where: { id: currentStock.id },
            data: { quantity: new Prisma.Decimal(newStockQty) },
          });
        } else {
          await tx.warehouseStock.create({
            data: {
              warehouseId: dto.warehouseId,
              productId: item.productId,
              quantity: new Prisma.Decimal(newStockQty),
            },
          });
        }

        stockMovements.push({
          productId: item.productId,
          warehouseId: dto.warehouseId,
          movementType: StockMovementType.PURCHASE_ENTRY,
          quantity: new Prisma.Decimal(item.quantityReceived),
          previousStock: new Prisma.Decimal(previousStockQty),
          newStock: new Prisma.Decimal(newStockQty),
          referenceType: 'GOODS_RECEIPT',
          referenceId: goodsReceipt.id,
          description: `Ingreso por Recepción de Compra ${po.orderNumber}`,
          createdBy: userId,
        });
      }

      if (stockMovements.length > 0) {
        await tx.stockMovement.createMany({
          data: stockMovements,
        });
      }

      // 3. Actualizar el estado de la Orden de Compra a RECEIVED
      await tx.purchaseOrder.update({
        where: { id: dto.purchaseOrderId },
        data: { status: PurchaseOrderStatus.RECEIVED },
      });

      return goodsReceipt;
    });
  }
}
