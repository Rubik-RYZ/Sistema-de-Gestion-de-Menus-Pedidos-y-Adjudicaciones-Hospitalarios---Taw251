import { Injectable } from '@nestjs/common';
const PdfPrinter = require('pdfmake');

const FONTS = {
  Helvetica: {
    normal: 'Helvetica',
    bold: 'Helvetica-Bold',
    italics: 'Helvetica-Oblique',
    bolditalics: 'Helvetica-BoldOblique',
  },
};
const printer = new PdfPrinter(FONTS);

const AZUL = '#1F4E79';
const AZUL_M = '#2E75B6';
const AZUL_L = '#D6E4F0';
const GRIS_FILA = '#F5F5F5';

const DIAS_LABELS = [
  'LUNES',
  'MARTES',
  'MIÉRCOLES',
  'JUEVES',
  'VIERNES',
  'SÁBADO',
  'DOMINGO',
];
const MESES = [
  '',
  'ENERO',
  'FEBRERO',
  'MARZO',
  'ABRIL',
  'MAYO',
  'JUNIO',
  'JULIO',
  'AGOSTO',
  'SEPTIEMBRE',
  'OCTUBRE',
  'NOVIEMBRE',
  'DICIEMBRE',
];

@Injectable()
export class MenuPdfService {
  async generarMenuSemanal(
    plan: any,
    semana: number,
    elementos: any[],
    autor: string,
    tipoDietaNombre?: string,
  ): Promise<Buffer> {
    // 1. Agrupar elementos por tiempoComida y dentro por categoriaPrep
    const grupos: Map<string, Map<string, Map<number, string>>> = new Map();

    for (const el of elementos) {
      const tiempo = el.tiempoComida?.nombre;
      const categoria = el.categoriaPrep?.nombre || 'Sin categoría';
      const dia = el.diaSemana;
      const preparacion = el.nombrePreparacion;

      if (!tiempo) continue;

      if (!grupos.has(tiempo)) grupos.set(tiempo, new Map());
      const porCategoria = grupos.get(tiempo)!;
      if (!porCategoria.has(categoria)) porCategoria.set(categoria, new Map());
      const porDia = porCategoria.get(categoria)!;
      porDia.set(dia, preparacion);
    }

    // 2. Obtener tiempos de comida en orden (según la BD)
    // Para mantener orden, podemos usar los tiempos que aparecen en los elementos,
    // pero también podemos leer la propiedad `orden` de tiempoComida si está disponible.
    // Como no tenemos el orden aquí, los ordenamos por aparición o los listamos manualmente.
    const tiempos = Array.from(grupos.keys());
    // Si quieres un orden fijo, puedes definir un array y filtrar, pero lo dejamos dinámico.

    // 3. Calcular fechas reales
    const fechas = this.calcularFechasReales(plan.fechaInicio, semana);

    // 4. Construir el docDefinition
    const docDefinition = this.buildDocDefinition(
      plan,
      semana,
      fechas,
      grupos,
      tiempos,
      autor,
      tipoDietaNombre,
    );

    return this.generarBuffer(docDefinition);
  }

  private calcularFechasReales(
    fechaInicioStr: string,
    semana: number,
  ): number[] {
    const inicio = new Date(fechaInicioStr);
    let diaInicio = inicio.getUTCDay();
    diaInicio = diaInicio === 0 ? 7 : diaInicio;
    const diasAlLunes = diaInicio - 1;
    const lunesSemana1 = new Date(inicio);
    lunesSemana1.setUTCDate(inicio.getUTCDate() - diasAlLunes);
    const lunesObjetivo = new Date(lunesSemana1);
    lunesObjetivo.setUTCDate(lunesSemana1.getUTCDate() + (semana - 1) * 7);
    const fechas: number[] = [];
    for (let i = 0; i < 7; i++) {
      const dia = new Date(lunesObjetivo);
      dia.setUTCDate(lunesObjetivo.getUTCDate() + i);
      fechas.push(dia.getUTCDate());
    }
    return fechas;
  }

  private buildDocDefinition(
    plan: any,
    semana: number,
    fechas: number[],
    grupos: Map<string, Map<string, Map<number, string>>>,
    tiempos: string[],
    autor: string,
    tipoDietaNombre?: string,
  ): any {
    const fechaIni = fechas[0];
    const fechaFin = fechas[6];
    const fecha = new Date(plan.fechaInicio);
    const mes = MESES[fecha.getMonth() + 1];
    const anio = fecha.getFullYear();

    const anchoDisponible = 817.89;
    const anchoPrimera = 70; // columna de tiempo de comida
    const anchoSegunda = 60; // columna de categoría
    const anchoDia = (anchoDisponible - anchoPrimera - anchoSegunda) / 7;

    // Construir el cuerpo de la tabla
    const body: any[][] = [];

    // Encabezado: primera celda vacía (dos columnas) + días
    body.push([
      {
        text: 'TIEMPO DE COMIDA',
        colSpan: 2,
        alignment: 'center',
        style: 'th',
        margin: [0, 3, 0, 3],
      },
      {},
      ...DIAS_LABELS.map((dia, i) => ({
        stack: [
          { text: dia, style: 'th' },
          { text: String(fechas[i]), style: 'thFecha' },
        ],
        alignment: 'center',
        fillColor: AZUL,
      })),
    ]);

    // Filas por tiempo de comida y categoría
    for (const tiempo of tiempos) {
      const porCategoria = grupos.get(tiempo)!;
      const categorias = Array.from(porCategoria.keys());
      const rowSpanTiempo = categorias.length;

      let isFirstRow = true;
      for (const categoria of categorias) {
        const porDia = porCategoria.get(categoria)!;
        const row: any[] = [];

        if (isFirstRow) {
          row.push({
            text: tiempo,
            rowSpan: rowSpanTiempo,
            style: 'tiempoLabel',
            alignment: 'center',
            fillColor: AZUL_L,
            valign: 'middle',
          });
          isFirstRow = false;
        } else {
          row.push({});
        }

        row.push({
          text: categoria,
          style: 'categoriaLabel',
          fillColor: GRIS_FILA,
        });

        for (let dia = 1; dia <= 7; dia++) {
          const preparacion = porDia.get(dia) || '';
          row.push({ text: preparacion, style: 'celdaPrep' });
        }
        body.push(row);
      }
    }

    return {
      pageOrientation: 'landscape',
      pageSize: 'A4',
      pageMargins: [12, 52, 12, 12],
      header: {
        margin: [12, 7, 12, 0],
        columns: [
          {
            width: '*',
            stack: [
              {
                text: 'HOSPITAL MUNICIPAL MODELO COREA',
                fontSize: 9,
                bold: true,
                font: 'Helvetica',
              },
              {
                text: 'UNIDAD DE NUTRICIÓN Y DIETOTERAPIA',
                fontSize: 7.5,
                font: 'Helvetica',
                color: '#444',
              },
            ],
          },
          {
            width: '*',
            alignment: 'right',
            stack: [
              {
                text: 'MENÚ SEMANAL',
                fontSize: 11,
                bold: true,
                color: AZUL,
                font: 'Helvetica',
              },
              {
                text:
                  tipoDietaNombre ||
                  plan.tipoDieta?.nombre ||
                  'DIETA BLANDA PACIENTES',
                fontSize: 8,
                bold: true,
                color: AZUL_M,
                font: 'Helvetica',
              },
            ],
          },
        ],
      },
      content: [
        {
          columns: [
            {
              text: `FECHA: del ${fechaIni} al ${fechaFin} de ${mes} de ${anio}   Semana ${semana}`,
              fontSize: 7,
              bold: true,
              font: 'Helvetica',
            },
            {
              text: `Elab. ${autor}`,
              fontSize: 6.5,
              alignment: 'right',
              font: 'Helvetica',
            },
          ],
          margin: [0, 0, 0, 3],
        },
        {
          table: {
            headerRows: 1,
            widths: [anchoPrimera, anchoSegunda, ...Array(7).fill(anchoDia)],
            body: body,
          },
          layout: {
            hLineWidth: () => 0.4,
            vLineWidth: () => 0.4,
            hLineColor: () => '#AAAAAA',
            vLineColor: () => '#AAAAAA',
            paddingLeft: () => 2,
            paddingRight: () => 2,
            paddingTop: () => 2,
            paddingBottom: () => 2,
          },
        },
      ],
      styles: {
        th: { fontSize: 7, bold: true, color: '#FFFFFF', font: 'Helvetica' },
        thFecha: {
          fontSize: 8.5,
          bold: true,
          color: '#FFD700',
          font: 'Helvetica',
        },
        tiempoLabel: {
          fontSize: 7,
          bold: true,
          color: AZUL,
          font: 'Helvetica',
          alignment: 'center',
        },
        categoriaLabel: {
          fontSize: 6.5,
          bold: true,
          color: '#111',
          font: 'Helvetica',
          fillColor: GRIS_FILA,
        },
        celdaPrep: { fontSize: 5.8, color: '#111', font: 'Helvetica' },
      },
      defaultStyle: { font: 'Helvetica', fontSize: 7 },
    };
  }

  private generarBuffer(docDefinition: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = printer.createPdfKitDocument(docDefinition);
      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
      doc.end();
    });
  }
}
