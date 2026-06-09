import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { AlimentosService } from './alimentos.service';
import { CreateAlimentoDto } from './dto/create-alimento.dto';
import { UpdateAlimentoDto } from './dto/update-alimento.dto';
import { Auth } from '../auth/decorators';

@Controller('alimentos')
@Auth()
export class AlimentosController {
  constructor(private readonly alimentosService: AlimentosService) {}

  @Get('categorias')
  getCategorias() {
    return this.alimentosService.getCategorias();
  }

  @Get('unidades')
  getUnidades() {
    return this.alimentosService.getUnidades();
  }

  @Post()
  create(@Body() createAlimentoDto: CreateAlimentoDto) {
    return this.alimentosService.create(createAlimentoDto);
  }

  @Get()
  findAll() {
    return this.alimentosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.alimentosService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAlimentoDto: UpdateAlimentoDto,
  ) {
    return this.alimentosService.update(id, updateAlimentoDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.alimentosService.remove(id);
  }
}
