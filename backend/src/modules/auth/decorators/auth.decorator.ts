import { applyDecorators, UseGuards } from '@nestjs/common';
import { RolUsuario } from '../enums/rol.enum';
import { ProtectorRol } from './protector-rol.decorator';
import { AuthGuard } from '@nestjs/passport';
import { UsuarioRolGuard } from '../guards/usuario-rol/usuario-rol.guard';

export function Auth(...roles: RolUsuario[]) {
  return applyDecorators(
    ProtectorRol(...roles),
    UseGuards(AuthGuard('jwt')),
    UseGuards(UsuarioRolGuard),
  );
}
