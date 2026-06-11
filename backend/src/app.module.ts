import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { MailModule } from './modules/mail/mail.module';
import { AlimentosModule } from './modules/alimentos/alimentos.module';
import { MenuModule } from './modules/menu/menu.module';
import { PreparacionesModule } from './modules/preparaciones/preparaciones.module';
import { ContratosModule } from './modules/contratos/contratos.module';
import { PedidosModule } from './modules/pedidos/pedidos.module';
import { PlanificacionModule } from './modules/planificacion/planificacion.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      database: process.env.DB_NAME,
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      entities: [],
      autoLoadEntities: true,
      synchronize: process.env.DB_SYNC === 'true',
    }),
    AuthModule,
    MailModule,
    AlimentosModule,
    PreparacionesModule,
    MenuModule,
    ContratosModule,
    PedidosModule,
    PlanificacionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
