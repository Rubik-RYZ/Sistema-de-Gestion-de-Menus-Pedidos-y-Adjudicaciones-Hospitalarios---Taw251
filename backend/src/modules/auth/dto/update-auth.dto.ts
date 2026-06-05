import { PartialType } from '@nestjs/mapped-types';
import { CreateUsuarioDto } from './create-user.dto';

export class UpdateAuthDto extends PartialType(CreateUsuarioDto) {}
