import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, DispatchStatus, InvoiceStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDispatchDto } from './dto/create-dispatch.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';

@Injectable()
export class DispatchesService {
  constructor(private readonly prisma: PrismaService) { }

  async findAll(paginationDto: PaginationDto): Promise<PaginatedResult<any>> {
    const { page, limit, skip, search } = paginationDto;

    const where: Prisma.DispatchWhereInput = {
      ...(search && {
        OR: [
          { dispatchNumber: { contains: search, mode: 'insensitive' } },
          { invoice: { fullNumber: { contains: search, mode: 'insensitive' } } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.dispatch.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          invoice: {
            select: {
              id: true,
              fullNumber: true,
              status: true,
              customer: { select: { id: true, businessName: true } },
            },
          },
          creator: { select: { id: true, fullName: true } },
        },
      }),
      this.prisma.dispatch.count({ where }),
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
    const dispatch = await this.prisma.dispatch.findUnique({
      where: { id },
      include: {
        invoice: {
          include: {
            customer: true,
            warehouse: true,
            details: { include: { product: true } },
          },
        },
        creator: { select: { id: true, fullName: true } },
      },
    });

    if (!dispatch) {
      throw new NotFoundException('Despacho no encontrado');
    }

    return dispatch;
  }

  async create(dto: CreateDispatchDto, userId: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: dto.invoiceId },
      include: { dispatches: true },
    });

    if (!invoice) {
      throw new NotFoundException('Factura no encontrada');
    }

    if (invoice.status !== InvoiceStatus.PENDING) {
      throw new BadRequestException('Solo se puede crear despacho para una factura pendiente');
    }

    if (invoice.dispatches.length > 0) {
      throw new BadRequestException('Esta factura ya tiene un despacho registrado');
    }

    const count = await this.prisma.dispatch.count();
    const dispatchNumber = `DES-${String(count + 1).padStart(6, '0')}`;

    return this.prisma.dispatch.create({
      data: {
        dispatchNumber,
        invoiceId: dto.invoiceId,
        dispatchDate: new Date(dto.dispatchDate),
        transportistName: dto.transportistName,
        transportistPlate: dto.transportistPlate,
        responsiblePerson: dto.responsiblePerson,
        deliveryAddress: dto.deliveryAddress,
        observations: dto.observations,
        createdBy: userId,
      },
      include: {
        invoice: {
          select: {
            id: true,
            fullNumber: true,
            status: true,
            customer: { select: { id: true, businessName: true } },
          },
        },
        creator: { select: { id: true, fullName: true } },
      },
    });
  }

  async markInTransit(id: string) {
    const dispatch = await this.prisma.dispatch.findUnique({ where: { id } });
    if (!dispatch) throw new NotFoundException('Despacho no encontrado');
    if (dispatch.status !== DispatchStatus.PENDING) {
      throw new BadRequestException('Solo se pueden despachar pedidos en estado pendiente');
    }

    return this.prisma.dispatch.update({
      where: { id },
      data: { status: DispatchStatus.IN_TRANSIT },
    });
  }

  async markDelivered(id: string) {
    const dispatch = await this.prisma.dispatch.findUnique({ where: { id } });
    if (!dispatch) throw new NotFoundException('Despacho no encontrado');
    if (dispatch.status === DispatchStatus.DELIVERED) {
      throw new BadRequestException('El despacho ya fue entregado');
    }

    return this.prisma.dispatch.update({
      where: { id },
      data: {
        status: DispatchStatus.DELIVERED,
        deliveryDate: new Date(),
      },
    });
  }
}
