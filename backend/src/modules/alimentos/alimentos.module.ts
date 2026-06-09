import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlimentosService } from './alimentos.service';
import { AlimentosController } from './alimentos.controller';
import { Alimento } from './entities/alimento.entity';
import { CategoriaAlimento } from './entities/categoria-alimento.entity';
import { UnidadMedida } from './entities/unidad-medida.entity';
import { AlimentoUm } from './entities/alimento-um.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Alimento,
      CategoriaAlimento,
      UnidadMedida,
      AlimentoUm,
    ]),
    AuthModule,
  ],
  controllers: [AlimentosController],
  providers: [AlimentosService],
  exports: [AlimentosService, TypeOrmModule],
})
export class AlimentosModule {}
