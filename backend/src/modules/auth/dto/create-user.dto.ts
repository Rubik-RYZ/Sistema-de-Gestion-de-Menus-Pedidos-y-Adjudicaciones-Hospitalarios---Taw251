import {
  IsEmail,
  IsEnum,
  IsString,
  MinLength,
  MaxLength,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';
import { RolUsuario } from '../enums/rol.enum';

export class CreateUsuarioDto {
  @IsString({ message: 'El nombre debe ser texto' })
  @IsNotEmpty({ message: 'El nombre no puede estar vacío' })
  @MaxLength(255, { message: 'El nombre no puede superar 255 caracteres' })
  nombre: string;

  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @MaxLength(255, { message: 'El correo no puede superar 255 caracteres' })
  email: string;

  @IsString({ message: 'La contraseña debe ser texto' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(50, { message: 'La contraseña no puede superar 50 caracteres' })
  password: string;

  @IsOptional()
  @IsEnum(RolUsuario, {
    message: `El rol debe ser: ${Object.values(RolUsuario).join(', ')}`,
  })
  rol?: RolUsuario;
}
