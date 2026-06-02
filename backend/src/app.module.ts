import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { personas } from './app.provider';
import App from 'next/app';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService, 
    {
      provide: 'PERSONAS',
      useValue: personas,
    },
  ],
})
export class AppModule {}
