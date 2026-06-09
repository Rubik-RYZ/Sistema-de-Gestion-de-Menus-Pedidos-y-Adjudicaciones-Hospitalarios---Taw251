import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  Query,
  Req,
} from '@nestjs/common';
import { type Request } from 'express';
import { AuthService } from './auth.service';
import {
  CreateUsuarioDto,
  LoginUsuarioDto,
  ConfirmAccountDto,
  UpdateAuthDto,
} from './dto';
import { RolUsuario } from './enums/rol.enum';
import { Auth, GetUsuario } from './decorators';
import { Usuario } from './entities/usuario.entity';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('registro')
  create(@Body() createUsuarioDto: CreateUsuarioDto) {
    return this.authService.create(createUsuarioDto);
  }

  @Post('confirmacion-cuenta')
  @HttpCode(HttpStatus.OK)
  confirmAccount(@Body() confirmAccountDto: ConfirmAccountDto) {
    return this.authService.confirmarCuenta(confirmAccountDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  loginUsuario(@Body() loginUsuarioDto: LoginUsuarioDto, @Req() req: Request) {
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      req.socket.remoteAddress ||
      '0.0.0.0';
    const browser = req.headers['user-agent'] || 'Desconocido';
    return this.authService.login(loginUsuarioDto, ip, browser);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @Auth()
  logout(@GetUsuario() usuario: Usuario, @Req() req: Request) {
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      req.socket.remoteAddress ||
      '0.0.0.0';
    const browser = req.headers['user-agent'] || 'Desconocido';
    return this.authService.logout(usuario.id, ip, browser);
  }

  @Get('check-auth-status')
  @Auth()
  checkAuthStatus(@GetUsuario() usuario: Usuario) {
    return this.authService.checkAuthStatus(usuario);
  }

  @Get('usuarios')
  @Auth(RolUsuario.ADMIN)
  findAll() {
    return this.authService.findAll();
  }

  @Get('logs')
  @Auth(RolUsuario.ADMIN)
  findLogs(
    @Query('page', new ParseIntPipe({ optional: true })) page = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit = 50,
  ) {
    return this.authService.findLogs(page, limit);
  }

  @Patch('usuarios/:id/rol')
  @Auth(RolUsuario.ADMIN)
  cambiarRol(
    @Param('id', ParseIntPipe) id: number,
    @Body('rol') rol: RolUsuario,
  ) {
    return this.authService.cambiarRol(id, rol);
  }

  @Get(':id')
  @Auth()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.authService.findOne(id);
  }
}
