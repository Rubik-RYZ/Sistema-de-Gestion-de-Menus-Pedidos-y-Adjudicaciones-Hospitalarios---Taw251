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
import { PreparacionesService } from './preparaciones.service';
import { CreatePreparacionDto } from './dto/create-preparacion.dto';
import { UpdatePreparacionDto } from './dto/update-preparacion.dto';
import { Auth } from '../auth/decorators';

@Controller('preparaciones')
@Auth()
export class PreparacionesController {
  constructor(private readonly preparacionesService: PreparacionesService) {}

  @Get('categorias')
  getCategorias() {
    return this.preparacionesService.getCategorias();
  }

  @Get('tipos-dieta')
  getTiposDieta() {
    return this.preparacionesService.getTiposDieta();
  }

  @Get('tiempos-comida')
  getTiemposComida() {
    return this.preparacionesService.getTiemposComida();
  }

  @Post()
  create(@Body() createPreparacionDto: CreatePreparacionDto) {
    return this.preparacionesService.create(createPreparacionDto);
  }

  @Get()
  findAll() {
    return this.preparacionesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.preparacionesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePreparacionDto: UpdatePreparacionDto,
  ) {
    return this.preparacionesService.update(id, updatePreparacionDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.preparacionesService.remove(id);
  }
}
