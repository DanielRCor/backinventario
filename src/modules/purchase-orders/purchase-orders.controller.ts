import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PurchaseOrdersService } from './purchase-orders.service';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { User } from '@prisma/client';

@ApiTags('Órdenes de Compra')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('purchase-orders')
export class PurchaseOrdersController {
  constructor(private readonly purchaseOrdersService: PurchaseOrdersService) { }

  @Get()
  @ApiOperation({ summary: 'Listar órdenes de compra' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.purchaseOrdersService.findAll(paginationDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener orden de compra por ID' })
  findOne(@Param('id') id: string) {
    return this.purchaseOrdersService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear orden de compra' })
  create(@Body() dto: CreatePurchaseOrderDto, @CurrentUser() user: User) {
    return this.purchaseOrdersService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar orden de compra' })
  update(@Param('id') id: string, @Body() dto: UpdatePurchaseOrderDto) {
    return this.purchaseOrdersService.update(id, dto);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Aprobar orden de compra' })
  approve(@Param('id') id: string) {
    return this.purchaseOrdersService.approve(id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Anular orden de compra' })
  cancel(@Param('id') id: string) {
    return this.purchaseOrdersService.cancel(id);
  }
}
