import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContratosController } from './contratos.controller';
import { ContratosService } from './contratos.service';
import { Contrato } from './entities/contrato.entity';
import { ContratoItem } from './entities/contrato-item.entity';
import { TipoContrato } from './entities/tipo-contrato.entity';
import { DiaEntregaTipoContrato } from './entities/dia-entrega-tipo-contrato.entity';
import { AuthModule } from '../auth/auth.module';
import { AlimentosModule } from '../alimentos/alimentos.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Contrato, ContratoItem, TipoContrato, DiaEntregaTipoContrato]),
    AuthModule,
    AlimentosModule,
  ],
  controllers: [ContratosController],
  providers: [ContratosService],
  exports: [ContratosService, TypeOrmModule],
})
export class ContratosModule {}
