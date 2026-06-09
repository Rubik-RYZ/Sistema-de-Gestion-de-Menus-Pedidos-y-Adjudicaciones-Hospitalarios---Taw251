import { Controller, Get, Post, Body, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ContratosService } from './contratos.service';
import { Auth } from '../auth/decorators';

@Controller('contratos')
@Auth()
export class ContratosController {
  constructor(private readonly contratosService: ContratosService) {}

  @Get('tipos')
  getTiposContrato() {
    return this.contratosService.findAllTipos();
  }

  @Get('activos')
  getActiveContratos(@Query('fecha') fecha: string) {
    // Si no mandan fecha, usar hoy
    const queryDate = fecha || new Date().toISOString().split('T')[0];
    return this.contratosService.findActiveContratos(queryDate);
  }

  @Post()
  create(@Body() data: any) {
    return this.contratosService.createContrato(data);
  }

  @Get()
  findAll() {
    return this.contratosService.findAllContratos();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.contratosService.findContrato(id);
  }
}
