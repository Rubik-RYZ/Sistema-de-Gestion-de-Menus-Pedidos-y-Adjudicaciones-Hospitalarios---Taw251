import {
  createParamDecorator,
  ExecutionContext,
  InternalServerErrorException,
} from '@nestjs/common';
import { type Request } from 'express';
import { Usuario } from '../entities/usuario.entity';

export const GetUsuario = createParamDecorator(
  (data: keyof Usuario | undefined, ctx: ExecutionContext) => {
    const req: Request = ctx.switchToHttp().getRequest();
    const usuario = req.user;

    if (!usuario)
      throw new InternalServerErrorException('Usuario no encontrado (request)');

    return data ? usuario[data] : usuario;
  },
);
