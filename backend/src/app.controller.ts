import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { type Persona } from './app.provider';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): Persona[] {
    return this.appService.getHello();
  }
}
