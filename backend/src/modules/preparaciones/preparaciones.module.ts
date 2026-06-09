import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PreparacionesService } from './preparaciones.service';
import { PreparacionesController } from './preparaciones.controller';
import { Preparacion } from './entities/preparacion.entity';
import { CategoriaPreparacion } from './entities/categoria-preparacion.entity';
import { TipoDieta } from './entities/tipo-dieta.entity';
import { TiempoComida } from './entities/tiempo-comida.entity';
import { PreparacionAlimento } from './entities/preparacion-alimento.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Preparacion,
      CategoriaPreparacion,
      TipoDieta,
      TiempoComida,
      PreparacionAlimento,
    ]),
    AuthModule,
  ],
  controllers: [PreparacionesController],
  providers: [PreparacionesService],
  exports: [PreparacionesService, TypeOrmModule],
})
export class PreparacionesModule {}
