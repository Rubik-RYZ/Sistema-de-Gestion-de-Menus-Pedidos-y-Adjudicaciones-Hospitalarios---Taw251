import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsBoolean,
  ValidateNested,
  IsArray,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAlimentoUmDto {
  @IsNumber()
  umId: number;

  @IsEnum(['RACION', 'DIA', 'COMPRA', 'ADICIONAL'])
  tipoUso: 'RACION' | 'DIA' | 'COMPRA' | 'ADICIONAL';

  @IsNumber()
  factor: number;

  @IsString()
  @IsOptional()
  nombrePorcion?: string;
}

export class CreateAlimentoDto {
  @IsString()
  @IsNotEmpty()
  codigo: string;

  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsNumber()
  @IsOptional()
  categoriaId?: number;

  @IsNumber()
  @IsOptional()
  costoVigenteBs?: number;

  @IsBoolean()
  @IsOptional()
  activo?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAlimentoUmDto)
  alimentosUm: CreateAlimentoUmDto[];
}
