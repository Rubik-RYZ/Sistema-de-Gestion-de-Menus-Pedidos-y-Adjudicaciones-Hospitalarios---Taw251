import { IsInt, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateElementoMenuAlimentoDto {
  @IsInt()
  alimentoId: number;

  @IsNumber()
  @Min(0)
  cantidadPorcion: number;

  @IsInt()
  @IsOptional()
  @Min(1)
  orden?: number;
}
