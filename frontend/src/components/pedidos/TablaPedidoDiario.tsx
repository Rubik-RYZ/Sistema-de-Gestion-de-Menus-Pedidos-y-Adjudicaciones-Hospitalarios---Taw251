import { formatearNumero } from '../../utils/formato';

export interface FilaAlimentoDiario {
  nombre: string;
  unidad: string;
  cantidad: number;
  costoEstimado: number;
}

export interface FilaPedidoDiario {
  tiempoComida: string;
  comensales: number;
  preparacion: string;
  alimentos: FilaAlimentoDiario[];
}

interface Props {
  filas: FilaPedidoDiario[];
  soloLectura?: boolean;
}

export default function TablaPedidoDiario({ filas, soloLectura = true }: Props) {
  let costoTotal = 0;
  
  return (
    <div style={{ background: 'white', borderRadius: 16, border: '1px solid var(--color-outline-variant)', overflow: 'hidden' }}>
      <table className="tabla-datos">
        <thead>
          <tr>
            <th>Tiempo de Comida</th>
            <th style={{ textAlign: 'center' }}>Comensales</th>
            <th>Preparación</th>
            <th>Ingredientes / Alimentos</th>
            <th style={{ textAlign: 'center' }}>U/M</th>
            <th style={{ textAlign: 'right' }}>Cantidad</th>
            <th style={{ textAlign: 'right' }}>Costo Aprox.</th>
          </tr>
        </thead>
        <tbody>
          {filas.length === 0 ? (
            <tr>
              <td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--color-outline)' }}>
                No hay requerimientos para este día en el plan de menú activo.
              </td>
            </tr>
          ) : (
            filas.map((fila, indexTC) => {
              const numAlimentos = fila.alimentos.length || 1;
              
              return fila.alimentos.map((alim, indexAlim) => {
                costoTotal += alim.costoEstimado;
                const isFirst = indexAlim === 0;

                return (
                  <tr key={`${indexTC}-${indexAlim}`}>
                    {isFirst && (
                      <>
                        <td rowSpan={numAlimentos} style={{ fontWeight: 600, color: 'var(--color-primary)', verticalAlign: 'top', paddingTop: 16 }}>
                          {fila.tiempoComida}
                        </td>
                        <td rowSpan={numAlimentos} style={{ textAlign: 'center', verticalAlign: 'top', paddingTop: 16 }}>
                          {fila.comensales}
                        </td>
                        <td rowSpan={numAlimentos} style={{ fontWeight: 500, color: 'var(--color-on-surface)', verticalAlign: 'top', paddingTop: 16 }}>
                          {fila.preparacion}
                        </td>
                      </>
                    )}
                    <td>{alim.nombre}</td>
                    <td style={{ textAlign: 'center' }}>{alim.unidad}</td>
                    <td style={{ textAlign: 'right', fontWeight: 500 }}>
                      {formatearNumero(alim.cantidad, 2)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {alim.costoEstimado > 0 ? `${formatearNumero(alim.costoEstimado, 2)} Bs.` : '-'}
                    </td>
                  </tr>
                );
              });
            })
          )}
        </tbody>
        <tfoot>
          <tr style={{ background: 'var(--color-surface-low)', fontWeight: 700 }}>
            <td colSpan={6} style={{ textAlign: 'right', padding: '16px', color: 'var(--color-on-surface-variant)' }}>
              COSTO ESTIMADO DEL DÍA:
            </td>
            <td style={{ textAlign: 'right', padding: '16px', color: 'var(--color-primary)', fontSize: 16 }}>
              {formatearNumero(costoTotal, 2)} Bs.
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

