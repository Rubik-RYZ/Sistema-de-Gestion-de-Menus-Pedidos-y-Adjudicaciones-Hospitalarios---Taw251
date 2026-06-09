import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUsuarioDto } from './dto/create-user.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './entities/usuario.entity';
import { LogAcceso } from './entities/log-acceso.entity';
import * as bcrypt from 'bcrypt';
import { ConfirmAccountDto } from './dto/confirm-account.dto';
import { LoginUsuarioDto } from './dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { JwtService } from '@nestjs/jwt';
import { RolUsuario } from './enums/rol.enum';
import { generateToken } from 'src/common/utils/token';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(LogAcceso)
    private readonly logAccesoRepository: Repository<LogAcceso>,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  async create(createUsuarioDto: CreateUsuarioDto) {
    try {
      const { email, password, ...userData } = createUsuarioDto;

      const existingUsuario = await this.usuarioRepository.findOne({
        where: { email },
      });

      if (existingUsuario) {
        throw new BadRequestException(`El correo ${email} ya está registrado.`);
      }

      const usuario = this.usuarioRepository.create({
        ...userData,
        email,
        passwordHash: bcrypt.hashSync(password, 10),
        rol: RolUsuario.NUTRICIONISTA,
      });

      const token = generateToken();
      usuario.token = token;

      await this.usuarioRepository.save(usuario);

      await this.mailService.enviarEmailConfirmacion({
        name: usuario.nombre,
        email: usuario.email,
        token: usuario.token,
      });

      return {
        message:
          'Usuario registrado. Revisa tu correo para confirmar la cuenta.',
      };
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async confirmarCuenta(confirmAccountDto: ConfirmAccountDto) {
    try {
      const { token } = confirmAccountDto;

      const usuario = await this.usuarioRepository.findOne({
        where: { token },
      });

      if (!usuario) {
        throw new UnauthorizedException(
          'Token de confirmación no válido o expirado.',
        );
      }

      if (usuario.confirmado) {
        throw new BadRequestException(
          'Esta cuenta ya fue confirmada anteriormente.',
        );
      }

      usuario.confirmado = true;
      usuario.token = null;
      await this.usuarioRepository.save(usuario);

      return {
        message: 'Cuenta confirmada correctamente. Ya puedes iniciar sesión.',
      };
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async login(loginUsuarioDto: LoginUsuarioDto, ip: string, browser: string) {
    const { email, password } = loginUsuarioDto;

    const usuario = await this.usuarioRepository.findOne({ where: { email } });

    if (!usuario) throw new UnauthorizedException('Credenciales no válidas.');

    if (!usuario.confirmado)
      throw new ForbiddenException(
        'La cuenta no ha sido confirmada. Revisa tu correo.',
      );

    if (!usuario.activo)
      throw new ForbiddenException(
        'Tu cuenta está desactivada. Contacta al administrador.',
      );

    if (!bcrypt.compareSync(password, usuario.passwordHash))
      throw new UnauthorizedException('Credenciales no válidas.');

    // AGREGA ESTO EN SU LUGAR:
    // if (password !== usuario.passwordHash) {
    //   throw new UnauthorizedException('Credenciales no válidas.');
    // }

    await this.registrarLog(usuario.id, ip, browser, 'INGRESO');

    const jwtToken = this.generateJWT({ id: usuario.id });

    return {
      token: jwtToken,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    };
  }

  async logout(usuarioId: number, ip: string, browser: string) {
    await this.registrarLog(usuarioId, ip, browser, 'SALIDA');
    return { message: 'Sesión cerrada correctamente.' };
  }

  checkAuthStatus(usuario: Usuario) {
    const jwtToken = this.generateJWT({ id: usuario.id });
    return {
      token: jwtToken,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    };
  }

  async findAll() {
    return this.usuarioRepository.find({
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        activo: true,
        confirmado: true,
        createdAt: true,
      },
      order: { rol: 'ASC', nombre: 'ASC' },
    });
  }

  async findOne(id: number) {
    const usuario = await this.usuarioRepository.findOne({
      where: { id },
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        activo: true,
        confirmado: true,
        createdAt: true,
      },
    });
    if (!usuario)
      throw new NotFoundException(`Usuario con ID ${id} no encontrado.`);
    return usuario;
  }

  async cambiarRol(id: number, rol: RolUsuario) {
    const usuario = await this.usuarioRepository.findOneBy({ id });
    if (!usuario)
      throw new NotFoundException(`Usuario con ID ${id} no encontrado.`);

    if (usuario.rol === rol)
      throw new BadRequestException(`El usuario ya tiene el rol: ${rol}`);

    usuario.rol = rol;
    await this.usuarioRepository.save(usuario);
    return { message: `Rol actualizado a ${rol} correctamente.` };
  }

  async findLogs(page = 1, limit = 50) {
    const [logs, total] = await this.logAccesoRepository.findAndCount({
      relations: { usuario: true },
      order: { fechaHora: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data: logs.map((l) => ({
        id: l.id,
        usuario: l.usuario?.nombre ?? 'N/A',
        email: l.usuario?.email ?? 'N/A',
        ip: l.direccionIp,
        evento: l.evento,
        browser: l.browser,
        fechaHora: l.fechaHora,
      })),
      total,
      page,
      limit,
    };
  }

  update(id: number, updateAuthDto: UpdateAuthDto) {
    return `This action updates a #${id} auth`;
  }

  private async registrarLog(
    usuarioId: number,
    ip: string,
    browser: string,
    evento: 'INGRESO' | 'SALIDA',
  ) {
    const log = this.logAccesoRepository.create({
      usuarioId,
      direccionIp: ip || '0.0.0.0',
      browser: browser || 'Desconocido',
      evento,
    });
    await this.logAccesoRepository.save(log);
  }

  private generateJWT(payload: JwtPayload) {
    return this.jwtService.sign(payload);
  }

  private handleDBErrors(error: unknown): never {
    const dbError = error as {
      code?: string;
      detail?: string;
      status?: number;
      message?: string;
    };
    if (dbError.code === '23505') {
      throw new BadRequestException(dbError.detail);
    }
    if (dbError.status) {
      throw error as Error;
    }
    throw new InternalServerErrorException(
      'Error inesperado, revisa los logs del servidor.',
    );
  }
}
