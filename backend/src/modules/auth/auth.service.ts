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
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  async create(createUsuarioDto: CreateUsuarioDto) {
    try {
      const { email, password, ...userData } = createUsuarioDto;

      //validacion correo
      const existingUsuario = await this.usuarioRepository.findOne({
        where: { email },
      });

      if (existingUsuario) {
        throw new BadRequestException(`El correo ${email} ya existe.`);
      }

      const usuario = this.usuarioRepository.create({
        ...userData,
        passwordHash: bcrypt.hashSync(password, 10),
      });

      // generar token correo (la funcion deberia estar en el path:  )
      const token = generateToken();
      usuario.token = token;

      await this.usuarioRepository.save(usuario);
      // enviar email de confirmacion
      await this.mailService.enviarEmailConfirmacion({
        name: usuario.nombre,
        email: usuario.email,
        token: usuario.token,
      });
      // no retornar todo del usuario
      return usuario;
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
        throw new UnauthorizedException('Token no válido');
      }
      if (usuario.confirmado) {
        throw new BadRequestException('Usuario ya confirmado');
      }

      usuario.confirmado = true;
      await this.usuarioRepository.save(usuario);
      return {
        message: 'Cuenta confirmada correctamente',
      };
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async login(loginUsuarioDto: LoginUsuarioDto) {
    const { email, password } = loginUsuarioDto;

    const usuario = await this.usuarioRepository.findOne({
      where: { email },
    });

    if (!usuario) throw new UnauthorizedException('Credenciales no validas');
    if (!usuario.confirmado)
      throw new ForbiddenException('La cuenta no a sido confirmada');

    if (bcrypt.compareSync(password, usuario.passwordHash))
      throw new UnauthorizedException('Credenciales no validas');

    const token = this.generateJWT({ id: usuario.id });
    return token;
  }

  checkAuthStatus(usuario: Usuario) {
    return {
      ...usuario,
      token: this.generateJWT({ id: usuario.id }),
    };
  }

  private generateJWT(payload: JwtPayload) {
    const token = this.jwtService.sign(payload);
    return token;
  }
  async findAll() {
    try {
      return await this.usuarioRepository.find({ order: { rol: 'ASC' } });
    } catch (error) {
      this.handleDBErrors(error);
    }
  }
  async cambiarRolUsuario(id: number, rol: RolUsuario) {
    try {
      const usuario = await this.findOne(id);
      if (usuario.rol === rol)
        throw new BadRequestException(
          'El usuario ya cuenta con el rol : ' + rol,
        );

      usuario.rol = rol;
      await this.usuarioRepository.save(usuario);
      return {
        message: 'Rol se cambio exitosamente',
      };
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async findOne(id: number) {
    try {
      const usuario = await this.usuarioRepository.findOneBy({ id });
      if (!usuario)
        throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
      return usuario;
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  update(id: number, updateAuthDto: UpdateAuthDto) {
    return `This action updates a #${id} auth`;
  }

  remove(id: number) {
    return `This action removes a #${id} auth`;
  }

  private handleDBErrors(error: unknown): never {
    const dbError = error as { code?: string; detail?: string };
    if (dbError.code === '23505') {
      throw new BadRequestException(dbError.detail);
    }
    console.log(error);
    throw new InternalServerErrorException(
      'Unexpected error, check server logs',
    );
  }
}
