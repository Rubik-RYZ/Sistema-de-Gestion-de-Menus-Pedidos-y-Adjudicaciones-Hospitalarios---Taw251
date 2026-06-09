import { Injectable } from '@nestjs/common';
import { type Transporter, createTransport } from 'nodemailer';

type EmailType = {
  name: string;
  email: string;
  token: string;
};

@Injectable()
export class MailService {
  private readonly transporter: Transporter;

  constructor() {
    this.transporter = createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  async enviarEmailConfirmacion({ email, token, name }: EmailType) {
    const emailMessage: unknown = await this.transporter.sendMail({
      from: 'Aplicacion Gestion Menus Hospitalarios y Adjudicaciones <admin@hospital.com>',
      to: email,
      subject: 'SistemaNutricion - Confirma tu cuenta',
      html: `<p>Hola: ${name}, has creado tu cuenta en el sistema, ya esta casi lista</p>
                <p>Visita el siguiente enlace:</p>
                <a href="${process.env.FRONTEND_URL}/confirmar-cuenta?token=${token}">Confirmar cuenta</a>
                <p>e ingresa el código: <b>${token}</b></p>`,
    });
    console.log('Mensaje enviado');
  }
}
