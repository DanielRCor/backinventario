import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { GoodsReceiptsService } from './goods-receipts.service';
import { CreateGoodsReceiptDto } from './dto/create-goods-receipt.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { User } from '@prisma/client';

@ApiTags('Ingreso de Mercadería')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('goods-receipts')
export class GoodsReceiptsController {
  constructor(private readonly goodsReceiptsService: GoodsReceiptsService) { }

  @Get()
  @ApiOperation({ summary: 'Listar notas de ingreso' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.goodsReceiptsService.findAll(paginationDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener nota de ingreso por ID' })
  findOne(@Param('id') id: string) {
    return this.goodsReceiptsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Registrar ingreso de mercadería' })
  create(@Body() dto: CreateGoodsReceiptDto, @CurrentUser() user: User) {
    return this.goodsReceiptsService.create(dto, user.id);
  }
}
