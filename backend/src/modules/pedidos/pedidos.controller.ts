import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { PedidosService } from './pedidos.service';
import { Auth } from '../auth/decorators';
@Controller('pedidos')
@Auth()
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) {}
  // ─── PEDIDO DIARIO DINÁMICO ──────────────────────────────────────────────────
  @Get('calcular-diario')
  calcularDiario(@Query('fecha') fecha: string) {
    return this.pedidosService.calcularDiario(fecha);
  }
  @Get('calcular-semanal')
  calcularSemanal(
    @Query('semana', ParseIntPipe) semana: number,
    @Query('tipoContratoId', ParseIntPipe) tipoContratoId: number,
  ) {
    return this.pedidosService.calcularSemanal(semana, tipoContratoId);
  }
  // ─── PEDIDOS SEMANALES ───────────────────────────────────────────────────────
  @Get('semanal')
  findAllSemanales() {
    return this.pedidosService.findAllPedidosSemanales();
  }
  @Get('semanal/:id')
  findSemanal(@Param('id', ParseIntPipe) id: number) {
    return this.pedidosService.findPedidoSemanal(id);
  }
  @Post('semanal')
  createSemanal(@Body() data: any) {
    return this.pedidosService.createPedidoSemanal(data);
  }
  @Patch('semanal/:id/estado')
  updateEstadoSemanal(
    @Param('id', ParseIntPipe) id: number,
    @Body('estado') estado: string,
  ) {
    return this.pedidosService.updateEstadoPedidoSemanal(id, estado);
  }
}
