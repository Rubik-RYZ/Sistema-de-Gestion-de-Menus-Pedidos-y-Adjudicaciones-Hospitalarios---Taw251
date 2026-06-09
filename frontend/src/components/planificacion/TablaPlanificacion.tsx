import { formatearNumero } from '../../utils/formato';
import type { FilaPlanificacionContrato } from '../../types';

interface Props {
  filas: FilaPlanificacionContrato[];
  mesesProgramados: number; 
}

export default function TablaPlanificacion({ filas, mesesProgramados }: Props) {
  if (!filas.length) {
    return (
      <div className="card estado-vacio">
        <p>Seleccione una categoría e ingrese los meses a programar para ver el cálculo.</p>
      </div>
    );
  }

  return (
    <div style={{ background: 'white', borderRadius: 16, border: '1px solid var(--color-outline-variant)', overflow: 'hidden' }}>
      <table className="tabla-datos">
        <thead>
          <tr>
            <th style={{ width: 50, textAlign: 'center' }}>#</th>
            <th>Alimento</th>
            <th style={{ textAlign: 'right' }}>Saldo Actual (Compra)</th>
            <th style={{ textAlign: 'right' }}>Saldo Proy. {mesesProgramados}m (Compra)</th>
            <th style={{ textAlign: 'right' }}>Prom. Semanal Menú (Día)</th>
            <th style={{ textAlign: 'center' }}>Meses</th>
            <th style={{ textAlign: 'right' }}>Consumo Total (Día)</th>
            <th style={{ textAlign: 'right' }}>A Adjudicar (Compra)</th>
            <th style={{ textAlign: 'right' }}>Costo Est. (Bs.)</th>
            <th style={{ textAlign: 'center' }}>Estado</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila, index) => (
            <tr 
              key={fila.alimento_id}  
              style={{ 
                background: fila.requiere_adjudicacion ? 'transparent' : 'var(--color-surface-dim)'
              }}
            >
              <td style={{ textAlign: 'center', color: 'var(--color-outline)' }}>{index + 1}</td>
              <td style={{ fontWeight: 600 }}>{fila.nombre_alimento}</td>
              <td style={{ textAlign: 'right' }}>
                {formatearNumero(fila.saldo_disponible_compra, 2)} {fila.unidad_compra}
              </td>
              <td style={{ textAlign: 'right', color: fila.saldo_proyectado_compra < 0 ? 'red' : 'inherit' }}>
                {formatearNumero(fila.saldo_proyectado_compra, 2)} {fila.unidad_compra}
              </td>
              <td style={{ textAlign: 'right', color: 'var(--color-outline)' }}>
                {formatearNumero(fila.promedio_semanal_menu_dia, 2)} {fila.unidad_dia}
              </td>
              <td style={{ textAlign: 'center' }}>{fila.meses_programados}</td>
              <td style={{ textAlign: 'right', fontWeight: 500 }}>
                {formatearNumero(fila.consumo_total_n_meses_dia, 2)} {fila.unidad_dia}
              </td>
              <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--color-primary)' }}>
                {formatearNumero(fila.cantidad_adjudicar_compra, 2)} {fila.unidad_compra}
              </td>
              <td style={{ textAlign: 'right', fontWeight: 600 }}>
                {fila.costo_estimado > 0 ? formatearNumero(fila.costo_estimado, 2) : '-'}
              </td>
              <td style={{ textAlign: 'center' }}>
                {fila.requiere_adjudicacion ? (
                  <span className="badge badge-warning">Requiere</span>
                ) : (
                  <span className="badge badge-success">Suficiente</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}