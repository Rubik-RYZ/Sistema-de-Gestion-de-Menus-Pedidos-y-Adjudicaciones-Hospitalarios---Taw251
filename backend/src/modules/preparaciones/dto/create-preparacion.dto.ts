import { IsString, IsNotEmpty, IsNumber, IsOptional, IsBoolean, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePreparacionAlimentoDto {
  @IsNumber()
  alimentoId: number;

  @IsNumber()
  @IsOptional()
  cantidadPorcionDefault?: number;

  @IsNumber()
  @IsOptional()
  orden?: number;
}

export class CreatePreparacionDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsNumber()
  @IsOptional()
  categoriaPrepId?: number;

  @IsBoolean()
  @IsOptional()
  activo?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePreparacionAlimentoDto)
  ingredientes: CreatePreparacionAlimentoDto[];
}
