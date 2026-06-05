import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  CreateUsuarioDto,
  LoginUsuarioDto,
  ConfirmAccountDto,
  UpdateAuthDto,
} from './dto';
import { RolUsuario } from './enums/rol.enum';
import { AuthGuard } from '@nestjs/passport';
import { UsuarioRolGuard } from './guards/usuario-rol/usuario-rol.guard';
import { Auth, GetUsuario } from './decorators';
import { Usuario } from './entities/usuario.entity';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('registro')
  create(@Body() CreateUsuarioDto: CreateUsuarioDto) {
    return this.authService.create(CreateUsuarioDto);
  }
  @Post('confirmacion-cuenta')
  @HttpCode(HttpStatus.OK)
  confirmAccount(@Body() confirmAccountDto: ConfirmAccountDto) {
    return this.authService.confirmarCuenta(confirmAccountDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  loginUsuario(@Body() loginUsuarioDto: LoginUsuarioDto) {
    return this.authService.login(loginUsuarioDto);
  }

  @Get('check-auth-status')
  @Auth()
  checkAuthStatus(@GetUsuario() usuario: Usuario) {
    return this.authService.checkAuthStatus(usuario);
  }

  @Get('usuarios')
  // @UseGuards(AuthGuard(), UsuarioRolGuard)
  // @SetMetadata('roles', [RolUsuario.ADMIN])
  @Auth(RolUsuario.ADMIN)
  findAll() {
    return this.authService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.authService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAuthDto: UpdateAuthDto) {
    return this.authService.update(+id, updateAuthDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.authService.remove(+id);
  }
}
