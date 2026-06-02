import { useState, useEffect } from 'react';
import { formatearNumero } from '../../utils/formato';
export interface FilaPedidoDiario {
  id: string; // único
  idAlimento: number;
  nombreAlimento: string;
  unidadCompraStr: string;
  cantidadCalculada: number;
  cantidadAjustada: number;
  precioReferencia: number;
}
interface Props {
  filas: FilaPedidoDiario[];
  soloLectura: boolean;
  onFilasChange: (nuevasFilas: FilaPedidoDiario[]) => void;
}
export default function TablaPedidoDiario({ filas, soloLectura, onFilasChange }: Props) {
  const [dataLocal, setDataLocal] = useState<FilaPedidoDiario[]>(filas);
  useEffect(() => {
    setDataLocal(filas);
  }, [filas]);
  const handleChangeCantidad = (id: string, valor: string) => {
    if (soloLectura) return;
    const num = parseFloat(valor);
    setDataLocal(prev => {
      const nuevo = prev.map(f => f.id === id ? { ...f, cantidadAjustada: isNaN(num) ? 0 : num } : f);
      onFilasChange(nuevo);
      return nuevo;
    });
  };
  const costoTotal = dataLocal.reduce((acc, f) => acc + (f.cantidadAjustada * f.precioReferencia), 0);
  return (
    <div style={{ background: 'white', borderRadius: 16, border: '1px solid var(--color-outline-variant)', overflow: 'hidden' }}>
      <table className="tabla-datos">
        <thead>
          <tr>
            <th style={{ width: 60, textAlign: 'center' }}>N°</th>
            <th>Alimento</th>
            <th>Unidad Compra</th>
            <th style={{ textAlign: 'right' }}>Cant. Calculada</th>
            <th style={{ textAlign: 'right' }}>Cant. a Solicitar</th>
            <th style={{ textAlign: 'right' }}>Costo Aprox.</th>
          </tr>
        </thead>
        <tbody>
          {dataLocal.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--color-outline)' }}>
                No hay requerimientos para este día.
              </td>
            </tr>
          ) : (
            dataLocal.map((fila, index) => {
              const esManual = fila.cantidadAjustada !== fila.cantidadCalculada;
              const costoLinea = fila.cantidadAjustada * fila.precioReferencia;
              return (
                <tr key={fila.id} style={{ background: esManual ? 'var(--color-surface-dim)' : 'transparent' }}>
                  <td style={{ textAlign: 'center', color: 'var(--color-outline)' }}>{index + 1}</td>
                  <td style={{ fontWeight: 600, color: 'var(--color-on-surface)' }}>{fila.nombreAlimento}</td>
                  <td>{fila.unidadCompraStr}</td>
                  <td style={{ textAlign: 'right', color: 'var(--color-outline)' }}>
                    {formatearNumero(fila.cantidadCalculada, 2)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <input 
                      type="number"
                      step="0.01"
                      className="input-field" 
                      style={{ 
                        width: 100, 
                        textAlign: 'right', 
                        padding: '4px 8px', 
                        borderColor: esManual ? 'var(--color-primary)' : 'var(--color-outline-variant)',
                        background: soloLectura ? 'var(--color-surface-low)' : 'white'
                      }}
                      disabled={soloLectura}
                      value={fila.cantidadAjustada || ''}
                      onChange={(e) => handleChangeCantidad(fila.id, e.target.value)}
                    />
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>
                    {costoLinea > 0 ? `${formatearNumero(costoLinea, 2)} Bs.` : '-'}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
        <tfoot>
          <tr style={{ background: 'var(--color-surface-low)', fontWeight: 700 }}>
            <td colSpan={5} style={{ textAlign: 'right', padding: '16px', color: 'var(--color-on-surface-variant)' }}>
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
