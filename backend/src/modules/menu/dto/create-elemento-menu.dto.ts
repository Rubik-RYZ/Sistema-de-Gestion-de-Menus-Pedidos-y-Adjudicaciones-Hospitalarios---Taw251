import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsOptional,
  IsNumber,
  Min,
} from 'class-validator';
export class CreateElementoMenuDto {
  @IsInt()
  planMenuId: number;
  @IsInt()
  @Min(1)
  numeroSemana: number;
  @IsInt()
  @Min(1)
  diaSemana: number;
  @IsInt()
  tiempoComidaId: number;
  @IsInt()
  @IsOptional()
  preparacionId?: number | null;
  @IsString()
  @IsNotEmpty()
  nombrePreparacion: string;
  @IsInt()
  @IsOptional()
  categoriaPrepId?: number | null;
  @IsInt()
  @Min(0)
  comensales: number;
  @IsInt()
  @IsOptional()
  @Min(1)
  orden?: number;
  @IsOptional()
  ingredientes?: any[];
}
