import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PedidosController } from './pedidos.controller';
import { PedidosService } from './pedidos.service';
import { PedidoSemanal } from './entities/pedido-semanal.entity';
import { PedidoSemanalDetalle } from './entities/pedido-semanal-detalle.entity';
// import { PedidoDiario } from './entities/pedido-diario.entity';
// import { PedidoDiarioDetalle } from './entities/pedido-diario-detalle.entity';
import { AuthModule } from '../auth/auth.module';
import { AlimentosModule } from '../alimentos/alimentos.module';
import { ContratosModule } from '../contratos/contratos.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([PedidoSemanal, PedidoSemanalDetalle]),
    AuthModule,
    AlimentosModule,
    ContratosModule,
  ],
  controllers: [PedidosController],
  providers: [PedidosService],
})
export class PedidosModule {}
