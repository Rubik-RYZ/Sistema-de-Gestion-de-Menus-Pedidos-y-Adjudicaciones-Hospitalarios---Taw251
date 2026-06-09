import { formatearNumero } from '../../utils/formato';
import { DIAS_SEMANA_ETIQUETAS, type DiaSemana } from '../../types';
export interface FilaPedidoSemanal {
  id: string;
  idAlimento: number;
  contratoItemId: number;
  nombreAlimento: string;
  unidadCompraStr: string;
  unidadDiaStr?: string;        
  saldoDisponibleContrato: number;
  cantidadesPorDia: Partial<Record<DiaSemana, number>>;
  totalSolicitado: number;
  totalSolicitadoDia?: number;   
  totalRecepcionado: number | null;
}
interface Props {
  diasEntrega: DiaSemana[];
  filas: FilaPedidoSemanal[];
  estado: 'BORRADOR' | 'EMITIDO' | 'CON_RECEPCION';
  onCellChange: (idFila: string, dia: DiaSemana, valor: number) => void;
  onRecepcionChange: (idFila: string, valor: number) => void;
}
export default function TablaPedidoSemanal({ diasEntrega, filas, estado, onCellChange, onRecepcionChange }: Props) {
  const editableSolicitud = estado === 'BORRADOR';
  const editableRecepcion = estado === 'CON_RECEPCION';
  return (
    <div style={{ background: 'white', borderRadius: 16, border: '1px solid var(--color-outline-variant)', overflow: 'hidden', overflowX: 'auto' }}>
      <table className="tabla-datos" style={{ minWidth: 800 }}>
        <thead>
          <tr>
            <th style={{ width: 40, textAlign: 'center' }}>N°</th>
            <th style={{ minWidth: 150 }}>Alimento</th>
            <th>U/C</th>
            <th style={{ textAlign: 'right' }}>Saldo Contrato</th>
            {diasEntrega.map(dia => (
              <th key={dia} style={{ textAlign: 'center', background: 'var(--color-surface-low)' }}>
                ENTREGA<br/>{DIAS_SEMANA_ETIQUETAS[dia]}
              </th>
            ))}
            <th style={{ textAlign: 'right', background: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)' }}>Total Solic.</th>
            <th style={{ textAlign: 'right', background: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)' }}>Total Solic. (Día)</th>

            <th style={{ textAlign: 'right', background: 'var(--color-surface-dim)' }}>Total Recepcionado</th>
          </tr>
        </thead>
        <tbody>
          {filas.length === 0 ? (
            <tr>
              <td colSpan={7 + diasEntrega.length} style={{ textAlign: 'center', padding: 32, color: 'var(--color-outline)' }}>
                No hay requerimientos para esta categoría en la semana indicada.
              </td>
            </tr>
          ) : (
            filas.map((fila, index) => {
              const alertaSaldo = fila.saldoDisponibleContrato <= 0;
              return (
                <tr key={fila.id}>
                  <td style={{ textAlign: 'center', color: 'var(--color-outline)' }}>{index + 1}</td>
                  <td style={{ fontWeight: 600, color: 'var(--color-on-surface)' }}>{fila.nombreAlimento}</td>
                  <td style={{ color: 'var(--color-outline)' }}>{fila.unidadCompraStr}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600, color: alertaSaldo ? 'var(--color-error)' : 'var(--color-success)' }}>
                    {formatearNumero(fila.saldoDisponibleContrato, 2)}
                  </td>
                  {diasEntrega.map(dia => {
                    const cant = fila.cantidadesPorDia[dia] || 0;
                    return (
                      <td key={dia} style={{ textAlign: 'center' }}>
                        <input 
                          type="number"
                          step="0.01"
                          className="input-field"
                          style={{ 
                            width: 80, textAlign: 'center', padding: '4px',
                            background: editableSolicitud ? 'white' : 'var(--color-surface-low)',
                            borderColor: cant > 0 && editableSolicitud ? 'var(--color-primary)' : 'var(--color-outline-variant)'
                          }}
                          disabled={!editableSolicitud}
                          value={cant || ''}
                          onChange={(e) => onCellChange(fila.id, dia, parseFloat(e.target.value) || 0)}
                        />
                      </td>
                    );
                  })}
                  <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--color-on-surface)' }}>
                    {formatearNumero(fila.totalSolicitado, 2)}
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--color-on-surface)' }}>
                    {fila.totalSolicitadoDia !== undefined ? `${formatearNumero(fila.totalSolicitadoDia, 2)} ${fila.unidadDiaStr || '?'}` : '—'}
                  </td>
                  <td style={{ textAlign: 'right', background: editableRecepcion ? 'var(--color-surface-dim)' : 'transparent' }}>
                    <input 
                      type="number"
                      step="0.01"
                      className="input-field"
                      style={{ 
                        width: 90, textAlign: 'right', padding: '4px',
                        background: editableRecepcion ? 'white' : 'var(--color-surface-low)',
                        fontWeight: 600
                      }}
                      disabled={!editableRecepcion}
                      value={fila.totalRecepcionado ?? ''}
                      placeholder={fila.totalRecepcionado === null ? '-' : '0'}
                      onChange={(e) => onRecepcionChange(fila.id, parseFloat(e.target.value) || 0)}
                    />
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}