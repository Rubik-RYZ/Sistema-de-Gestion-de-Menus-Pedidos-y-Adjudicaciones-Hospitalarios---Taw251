import React, { useMemo } from 'react';
import type { ElementoMenu, Alimento } from '../../types';
import { formatearNumero } from '../../utils/formato';

interface Props {
  elementos: ElementoMenu[];
  alimentos: Alimento[];
  nComensales: number;
  tiemposComida: { id: number; nombre: string; orden: number }[];
}

interface FilaCalculada {
  idIngrediente: number;
  nombrePreparacion: string;
  tiempoComida: string;
  alimentoNombre: string;
  cantidadPorComensal: number;
  unidadRacion: string;
  totalRacion: number;
  totalDia: number;
  unidadDia: string;
}

export default function TablaCantidadesDia({ elementos, alimentos, nComensales, tiemposComida }: Props) {
  const datosPorTiempo = useMemo(() => {
    const agrupado: Record<string, { filas: FilaCalculada[] }> = {};

    elementos.forEach((elem) => {
      const tiempoComida = elem.tiempoComida?.nombre;
      if (!tiempoComida) return; // Ignorar elementos sin tiempo de comida

      if (!agrupado[tiempoComida]) agrupado[tiempoComida] = { filas: [] };

      const comensalesAplicados = elem.comensales > 0 ? elem.comensales : nComensales;

      (elem.ingredientes || []).forEach((ing) => {
        const alimento = alimentos.find(a => a.id === ing.alimentoId);
        if (!alimento) return;

        const totalRacion = ing.cantidadPorcion * comensalesAplicados;

        const umDia = alimento.alimentosUm?.find(u => u.tipoUso === 'DIA');
        const factorDia = umDia?.factor ? Number(umDia.factor) : 1;
        const unidadDia = umDia?.unidadMedida?.simbolo || '?';
        const umRacion = alimento.alimentosUm?.find(u => u.tipoUso === 'RACION');
        const unidadRacion = umRacion?.unidadMedida?.simbolo || '?';
        const totalDia = totalRacion / factorDia;

        agrupado[tiempoComida].filas.push({
          idIngrediente: ing.id,
          nombrePreparacion: elem.nombrePreparacion,
          tiempoComida,
          alimentoNombre: alimento.nombre,
            cantidadPorComensal: ing.cantidadPorcion,
            unidadRacion,
            totalRacion,
            totalDia,
            unidadDia,
          });
        });
      });

      return agrupado;
    }, [elementos, alimentos, nComensales]);

    // Orden dinámico basado en los tiempos de la base de datos (respetando el campo 'orden')
    const tiemposOrdenados = tiemposComida
      .map(t => t.nombre)                     // extraemos los nombres
      .filter(nombre => datosPorTiempo[nombre] && datosPorTiempo[nombre].filas.length > 0);

  if (tiemposOrdenados.length === 0) {
    return <div className="estado-vacio">No hay ingredientes registrados para este día.</div>;
  }

  return (
    <>
      <div style={{ overflowX: 'auto' }}>
        <table className="tabla-datos">
          <thead>
            <tr>
              <th style={{ width: 180 }}>Preparación</th>
              <th style={{ width: 220 }}>Alimento</th>
              <th style={{ textAlign: 'right' }}>Cant./Comensal</th>
              <th style={{ textAlign: 'right' }}>Total Día (Ración)</th>
              <th style={{ textAlign: 'right', background: 'var(--color-surface-container)' }}>A Solicitar (Día)</th>
            </tr>
          </thead>
          <tbody>
            {tiemposOrdenados.map((tiempo) => (
              <React.Fragment key={tiempo}>
                <tr>
                  <td colSpan={5} style={{
                    background: 'var(--color-surface-dim)', fontWeight: 700, color: 'var(--color-primary)',
                    padding: '8px 12px', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em'
                  }}>
                    {tiempo}
                  </td>
                </tr>
                {datosPorTiempo[tiempo].filas.map((fila, fIdx) => {
                  const mostrarParentesis = !fila.nombrePreparacion.includes('(');
                  return (
                    <tr key={fila.idIngrediente} style={fIdx === datosPorTiempo[tiempo].filas.length - 1 ? { borderBottom: '2px solid var(--color-surface-dim)' } : {}}>
                      <td style={{ color: 'var(--color-on-surface-variant)', fontSize: 12 }}>
                        {fila.nombrePreparacion} {mostrarParentesis && `(${nComensales} pac.)`}
                      </td>
                      <td style={{ fontWeight: 500 }}>{fila.alimentoNombre}</td>
                      <td style={{ textAlign: 'right', color: 'var(--color-on-surface-variant)' }}>
                        {formatearNumero(fila.cantidadPorComensal, 2)} {fila.unidadRacion}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 500 }}>
                        {formatearNumero(fila.totalRacion, 2)} {fila.unidadRacion}
                      </td>
                      <td style={{ textAlign: 'right', background: 'var(--color-surface-low)', fontWeight: 700, color: 'var(--color-primary)' }}>
                        {formatearNumero(fila.totalDia, 2)} {fila.unidadDia}
                      </td>
                    </tr>
                  );
                })}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{
        background: 'var(--color-surface-container)', padding: '16px 24px',
        display: 'flex', justifyContent: 'center',
        borderTop: '1px solid var(--color-outline-variant)'
      }}>
        <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 13 }}>
          Cantidades calculadas según el menú y las conversiones de unidad.
        </div>
      </div>
    </>
  );
}