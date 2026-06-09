import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenuService } from './menu.service';
import { MenuController } from './menu.controller';
import { PlanMenu } from './entities/plan-menu.entity';
import { ElementoMenu } from './entities/elemento-menu.entity';
import { ElementoMenuAlimento } from './entities/elemento-menu-alimento.entity';
import { TipoDieta } from './entities/tipo-dieta.entity';
import { TiempoComida } from './entities/tiempo-comida.entity';
import { CategoriaPreparacion } from './entities/categoria-preparacion.entity';
import { MenuPdfService } from './menuPdf.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PlanMenu,
      ElementoMenu,
      ElementoMenuAlimento,
      TipoDieta,
      TiempoComida,
      CategoriaPreparacion,
    ]),
  ],
  controllers: [MenuController],
  providers: [MenuService, MenuPdfService],
  exports: [MenuService],
})
export class MenuModule {}
