import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Query,
  Res,
  Req,
} from '@nestjs/common';
import { MenuService } from './menu.service';
import { CreatePlanMenuDto } from './dto/create-plan-menu.dto';
import { UpdatePlanMenuDto } from './dto/update-plan-menu.dto';
import { CreateElementoMenuDto } from './dto/create-elemento-menu.dto';
import { CreateElementoMenuAlimentoDto } from './dto/create-elemento-menu-alimento.dto';
import { Auth } from '../auth/decorators';
import { MenuPdfService } from './menuPdf.service';
import { type Response, type Request } from 'express';

@Controller('menu')
@Auth()
export class MenuController {
  constructor(
    private readonly menuService: MenuService,
    private readonly menuPdfService: MenuPdfService,
  ) {}

  @Get('tipos-dieta')
  getTiposDieta() {
    return this.menuService.getTiposDieta();
  }

  @Get('tiempos-comida')
  getTiemposComida() {
    return this.menuService.getTiemposComida();
  }

  @Get('categorias-preparacion')
  getCategoriasPreparacion() {
    return this.menuService.getCategoriasPreparacion();
  }

  @Get('planes')
  findAllPlanes() {
    return this.menuService.findAllPlanes();
  }

  @Post('planes')
  createPlan(@Body() dto: CreatePlanMenuDto) {
    return this.menuService.createPlan(dto);
  }

  @Get('planes/:id')
  findOnePlan(@Param('id', ParseIntPipe) id: number) {
    return this.menuService.findOnePlan(id);
  }

  @Patch('planes/:id')
  updatePlan(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePlanMenuDto,
  ) {
    return this.menuService.updatePlan(id, dto);
  }

  @Delete('planes/:id')
  removePlan(@Param('id', ParseIntPipe) id: number) {
    return this.menuService.removePlan(id);
  }

  @Get('planes/:planId/elementos')
  getElementos(
    @Param('planId', ParseIntPipe) planId: number,
    @Query('semana') semana?: string,
  ) {
    return this.menuService.getElementosByPlan(
      planId,
      semana ? parseInt(semana) : undefined,
    );
  }

  @Post('elementos')
  createElement(@Body() dto: CreateElementoMenuDto) {
    return this.menuService.createElement(dto);
  }

  @Patch('elementos/:id')
  updateElemento(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreateElementoMenuDto>,
  ) {
    return this.menuService.updateElemento(id, dto);
  }

  @Delete('elementos/:id')
  removeElemento(@Param('id', ParseIntPipe) id: number) {
    return this.menuService.removeElemento(id);
  }

  @Get('elementos/:elementoId/ingredientes')
  getIngredientes(@Param('elementoId', ParseIntPipe) elementoId: number) {
    return this.menuService.getIngredientesByElemento(elementoId);
  }

  @Post('elementos/:elementoId/ingredientes')
  addIngrediente(
    @Param('elementoId', ParseIntPipe) elementoId: number,
    @Body() dto: CreateElementoMenuAlimentoDto,
  ) {
    return this.menuService.addIngrediente(elementoId, dto);
  }

  @Delete('ingredientes/:id')
  removeIngrediente(@Param('id', ParseIntPipe) id: number) {
    return this.menuService.removeIngrediente(id);
  }

  // usaremos for

  @Get('planes/:planId/pdf')
  async descargarMenuPdf(
    @Param('planId', ParseIntPipe) planId: number,
    @Query('semana', ParseIntPipe) semana: number = 1,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const plan = await this.menuService.findOnePlan(planId);
    const elementos = await this.menuService.getElementosByPlan(planId, semana);
    const autor = (req.user as any)?.nombre || 'Anomimo';
    const tipoDietaNombre = plan.tipoDieta?.nombre;

    const buffer = await this.menuPdfService.generarMenuSemanal(
      plan,
      semana,
      elementos,
      autor,
      tipoDietaNombre,
    );

    const filename = `menu_semana${semana}_${new Date(plan.fechaInicio).getFullYear()}.pdf`;
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }
}
