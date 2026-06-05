import { SetMetadata } from '@nestjs/common';
import { RolUsuario } from '../enums/rol.enum';

export const META_ROLES = 'roles';

export const ProtectorRol = (...args: RolUsuario[]) =>
  SetMetadata(META_ROLES, args);
