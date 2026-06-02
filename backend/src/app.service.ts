import { Inject, Injectable } from '@nestjs/common';
import { type Persona } from './app.provider';

@Injectable()
export class AppService {
  //private personas: Persona[] = personas;
  private cadena: string = 'Hola Mundo';
  constructor(@Inject('PERSONAS') private personas: Persona[]) {}
  getHello(): Persona[] {
    return this.personas;
  }
}
