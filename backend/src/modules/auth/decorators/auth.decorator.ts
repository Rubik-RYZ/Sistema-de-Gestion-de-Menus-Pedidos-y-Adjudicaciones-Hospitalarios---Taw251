import { applyDecorators } from '@nestjs/common';
import { RolUsuario } from '../enums/rol.enum';
import { ProtectorRol } from './protector-rol.decorator';

export function Auth(...roles: RolUsuario[]) {
  return applyDecorators(ProtectorRol(...roles));
}
