import { Controller, Post, Body } from '@nestjs/common';
import { PlanificacionService } from './planificacion.service';
import { CalcularPlanificacionDto } from './dto/calcular-planificacion.dto';
import { Auth } from '../auth/decorators';

@Controller('planificacion')
@Auth()
export class PlanificacionController {
  constructor(private readonly planificacionService: PlanificacionService) {}

  @Post('calcular')
  calcular(@Body() calcularDto: CalcularPlanificacionDto) {
    return this.planificacionService.calcular(calcularDto);
  }
}
