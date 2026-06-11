import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { InvoiceStatus, StockMovementType } from '@prisma/client';

@Injectable()
export class InvoicesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createInvoiceDto: CreateInvoiceDto, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Validar que la serie exista y esté activa
      const series = await tx.invoiceSeries.findFirst({
        where: { type: createInvoiceDto.type, isActive: true },
        orderBy: { series: 'asc' },
      });

      if (!series) {
        throw new BadRequestException(`No active series found for invoice type ${createInvoiceDto.type}`);
      }

      // 2. Validar stock y preparar detalles
      let subtotal = 0;
      const detailsToCreate = [];
      const stockUpdates = [];
      const kardexMovements = [];

      for (const detail of createInvoiceDto.details) {
        const product = await tx.product.findUnique({
          where: { id: detail.productId },
        });

        if (!product) {
          throw new NotFoundException(`Product ${detail.productId} not found`);
        }

        const warehouseStock = await tx.warehouseStock.findUnique({
          where: {
            warehouseId_productId: {
              warehouseId: createInvoiceDto.warehouseId,
              productId: detail.productId,
            },
          },
        });

        const currentStock = warehouseStock ? Number(warehouseStock.quantity) : 0;
        
        if (currentStock < detail.quantity) {
          throw new BadRequestException(`Insufficient stock for product ${product.name}. Required: ${detail.quantity}, Available: ${currentStock}`);
        }

        const detailSubtotal = detail.quantity * detail.unitPrice;
        subtotal += detailSubtotal;

        detailsToCreate.push({
          productId: detail.productId,
          quantity: detail.quantity,
          unitPrice: detail.unitPrice,
          subtotal: detailSubtotal,
        });

        stockUpdates.push(
          tx.warehouseStock.update({
            where: {
              warehouseId_productId: {
                warehouseId: createInvoiceDto.warehouseId,
                productId: detail.productId,
              },
            },
            data: {
              quantity: {
                decrement: detail.quantity,
              },
            },
          })
        );

        kardexMovements.push({
          productId: detail.productId,
          warehouseId: createInvoiceDto.warehouseId,
          movementType: StockMovementType.SALE,
          quantity: detail.quantity,
          previousStock: currentStock,
          newStock: currentStock - detail.quantity,
          createdBy: userId,
          description: `Sale - Invoice ${createInvoiceDto.type}`,
        });
      }

      // 3. Calcular impuestos
      const igv = subtotal * 0.18;
      const total = subtotal + igv;

      // 4. Incrementar número de serie
      const updatedSeries = await tx.invoiceSeries.update({
        where: { id: series.id },
        data: { currentNumber: { increment: 1 } },
      });

      const number = updatedSeries.currentNumber;
      const fullNumber = `${series.series}-${String(number).padStart(8, '0')}`;

      // 5. Crear factura
      const invoice = await tx.invoice.create({
        data: {
          type: createInvoiceDto.type,
          series: series.series,
          number: number,
          fullNumber: fullNumber,
          issueDate: new Date(),
          customer: { connect: { id: createInvoiceDto.customerId } },
          warehouse: { connect: { id: createInvoiceDto.warehouseId } },
          creator: { connect: { id: userId } },
          subtotal,
          igv,
          total,
          observations: createInvoiceDto.observations,
          details: {
            create: detailsToCreate,
          },
        },
      });

      // 6. Ejecutar actualizaciones de stock
      await Promise.all(stockUpdates);

      // 7. Crear movimientos de Kardex enlazando la factura
      const movementsWithRef = kardexMovements.map(m => ({
        ...m,
        referenceId: invoice.id,
        referenceType: 'INVOICE',
        description: `Sale - Invoice ${fullNumber}`,
      }));
      
      await tx.stockMovement.createMany({
        data: movementsWithRef,
      });

      return invoice;
    });
  }

  async findAll() {
    return this.prisma.invoice.findMany({
      include: {
        customer: true,
        warehouse: true,
        creator: {
          select: { id: true, username: true, fullName: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: {
        customer: true,
        warehouse: true,
        dispatches: {
          select: {
            id: true,
            dispatchNumber: true,
            status: true,
            dispatchDate: true,
            deliveryDate: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        details: {
          include: {
            product: true,
          },
        },
        creator: {
          select: { id: true, username: true, fullName: true },
        },
      },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    return invoice;
  }

  async markAsPaid(id: string) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id } });
    if (!invoice) throw new NotFoundException('Invoice not found');
    if (invoice.status !== InvoiceStatus.PENDING) {
      throw new BadRequestException('Only PENDING invoices can be marked as PAID');
    }
    
    return this.prisma.invoice.update({
      where: { id },
      data: { status: InvoiceStatus.PAID },
    });
  }

  async cancel(id: string, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findUnique({
        where: { id },
        include: { details: true },
      });

      if (!invoice) throw new NotFoundException('Invoice not found');
      if (invoice.status === InvoiceStatus.CANCELLED) {
        throw new BadRequestException('Invoice is already cancelled');
      }

      // Restore stock and create return kardex entries
      const stockUpdates = [];
      const kardexMovements = [];

      for (const detail of invoice.details) {
        const warehouseStock = await tx.warehouseStock.findUnique({
          where: {
            warehouseId_productId: {
              warehouseId: invoice.warehouseId,
              productId: detail.productId,
            },
          },
        });

        const currentStock = warehouseStock ? Number(warehouseStock.quantity) : 0;

        stockUpdates.push(
          tx.warehouseStock.update({
            where: {
              warehouseId_productId: {
                warehouseId: invoice.warehouseId,
                productId: detail.productId,
              },
            },
            data: {
              quantity: {
                increment: detail.quantity,
              },
            },
          })
        );

        kardexMovements.push({
          productId: detail.productId,
          warehouseId: invoice.warehouseId,
          movementType: StockMovementType.RETURN,
          quantity: detail.quantity,
          previousStock: currentStock,
          newStock: currentStock + Number(detail.quantity),
          createdBy: userId,
          referenceId: invoice.id,
          referenceType: 'INVOICE',
          description: `Cancelled Invoice ${invoice.fullNumber}`,
        });
      }

      await Promise.all(stockUpdates);

      await tx.stockMovement.createMany({
        data: kardexMovements,
      });

      return tx.invoice.update({
        where: { id },
        data: { status: InvoiceStatus.CANCELLED },
      });
    });
  }
}
