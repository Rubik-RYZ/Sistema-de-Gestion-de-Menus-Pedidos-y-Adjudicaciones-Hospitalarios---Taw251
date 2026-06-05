import {
  createParamDecorator,
  ExecutionContext,
  InternalServerErrorException,
} from '@nestjs/common';
import { type Request } from 'express';
import { Usuario } from '../entities/usuario.entity';

// para q no salga usuario does not y q funcione, ya q con type of no funciona req.usuario haremos lo sigiete:
declare module 'express' {
  interface Request {
    usuario?: Usuario;
  }
}

export const GetUsuario = createParamDecorator(
  (data: keyof Usuario | undefined, ctx: ExecutionContext) => {
    const req: Request = ctx.switchToHttp().getRequest();
    const usuario = req.usuario;

    if (!usuario)
      throw new InternalServerErrorException('Usuario no encontrado (request)');

    return data ? usuario[data] : usuario;
  },
);
