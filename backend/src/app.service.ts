import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  private cadena: string = 'Hola Mundo';
  constructor() {}
  getHello(): string {
    return this.cadena;
  }
}
