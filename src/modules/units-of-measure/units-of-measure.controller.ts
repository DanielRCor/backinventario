import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UnitsOfMeasureService } from './units-of-measure.service';
import { CreateUnitDto } from './dto/create-unit.dto';

@ApiTags('Unidades de Medida')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('units-of-measure')
export class UnitsOfMeasureController {
  constructor(private readonly unitsService: UnitsOfMeasureService) {}

  @Get()
  @ApiOperation({ summary: 'Listar unidades de medida' })
  findAll() {
    return this.unitsService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Crear unidad de medida' })
  create(@Body() dto: CreateUnitDto) {
    return this.unitsService.create(dto);
  }
}
