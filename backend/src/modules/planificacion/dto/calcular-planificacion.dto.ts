import { IsNumber, IsPositive } from 'class-validator';

export class CalcularPlanificacionDto {
  @IsNumber()
  @IsPositive()
  idCategoria: number;

  @IsNumber()
  @IsPositive()
  mesesProgramados: number;
}
