import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { User } from '@prisma/client';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreateDispatchDto } from './dto/create-dispatch.dto';
import { DispatchesService } from './dispatches.service';

@ApiTags('Despachos')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('dispatches')
export class DispatchesController {
  constructor(private readonly dispatchesService: DispatchesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar despachos' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.dispatchesService.findAll(paginationDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener despacho por ID' })
  findOne(@Param('id') id: string) {
    return this.dispatchesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear despacho desde factura' })
  create(@Body() dto: CreateDispatchDto, @CurrentUser() user: User) {
    return this.dispatchesService.create(dto, user.id);
  }

  @Patch(':id/in-transit')
  @ApiOperation({ summary: 'Marcar despacho en tránsito' })
  markInTransit(@Param('id') id: string) {
    return this.dispatchesService.markInTransit(id);
  }

  @Patch(':id/delivered')
  @ApiOperation({ summary: 'Marcar despacho entregado' })
  markDelivered(@Param('id') id: string) {
    return this.dispatchesService.markDelivered(id);
  }
}
