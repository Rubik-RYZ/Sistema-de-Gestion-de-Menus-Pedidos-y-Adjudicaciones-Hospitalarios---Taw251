import { IsNotEmpty, IsString } from 'class-validator';

export class ConfirmAccountDto {
  @IsString({ message: 'Token no valido' })
  @IsNotEmpty({ message: 'El token es requerido' })
  //@MinLength(6, { message: 'Token no valido'})
  // @MaxLength(6)
  token: string;
}
