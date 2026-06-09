import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { Usuario } from '../../entities/usuario.entity';
import { META_ROLES } from '../../decorators/protector-rol.decorator';

@Injectable()
export class UsuarioRolGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const rolesValidos: string[] = this.reflector.get(
      META_ROLES,
      context.getHandler(),
    );

    if (!rolesValidos || rolesValidos.length === 0) return true;

    const req = context.switchToHttp().getRequest();

    const usuario = req.user as Usuario;

    // aca ahora ya q la entity de usuario es un rol unico string entonces haremos lo siguiente:

    if (!usuario) throw new BadRequestException('Usuario no encontrado (aqui)');
    const { rol } = usuario;

    if (rolesValidos.includes(rol)) return true;

    throw new ForbiddenException(
      `Usuario ${usuario.nombre} necesita un rol valido: [${rolesValidos.join(',')}]`,
    );

    // const validRoles = this.reflector.getAllAndOverride<Role[]>(
    //   ROLES_KEY,
    //   context.getHandler().get
    // );
    return true;
  }
}
