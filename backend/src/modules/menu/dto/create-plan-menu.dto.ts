import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
} from 'class-validator';

export class CreatePlanMenuDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsInt()
  tipoDietaId: number;

  @IsString()
  @IsNotEmpty()
  fechaInicio: string;

  @IsInt()
  @Min(1)
  nSemanas: number;

  @IsInt()
  @Min(1)
  recurrencia: number;

  @IsBoolean()
  @IsOptional()
  activo?: boolean;
}
