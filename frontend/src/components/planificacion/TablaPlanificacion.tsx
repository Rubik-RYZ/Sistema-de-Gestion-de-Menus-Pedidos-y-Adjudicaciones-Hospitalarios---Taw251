import { formatearNumero } from '../../utils/formato';
import type { FilaPlanificacionContrato } from '../../types';
interface Props {
  filas: FilaPlanificacionContrato[];
  unidadAbreviatura?: string;
}
export default function TablaPlanificacion({ filas, unidadAbreviatura = 'kg' }: Props) {
  if (filas.length === 0) {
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
            <th style={{ textAlign: 'right' }}>Saldo Actual</th>
            <th style={{ textAlign: 'right' }}>Prom. Semanal Menú</th>
            <th style={{ textAlign: 'center' }}>Meses</th>
            <th style={{ textAlign: 'right' }}>Consumo Total</th>
            <th style={{ textAlign: 'right' }}>A Adjudicar</th>
            <th style={{ textAlign: 'right' }}>Costo Est. (Bs.)</th>
            <th style={{ textAlign: 'center' }}>Estado</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila, index) => (
            <tr 
              key={fila.idAlimento}
              style={{ 
                background: fila.requiereAdjudicacion ? 'transparent' : 'var(--color-surface-dim)'
              }}
            >
              <td style={{ textAlign: 'center', color: 'var(--color-outline)' }}>{index + 1}</td>
              <td style={{ fontWeight: 600 }}>
                {fila.alimento?.nombre || `Alimento #${fila.idAlimento}`}
              </td>
              <td style={{ textAlign: 'right' }}>
                {formatearNumero(fila.saldoDisponibleActual, 2)} {unidadAbreviatura}
              </td>
              <td style={{ textAlign: 'right', color: 'var(--color-outline)' }}>
                {formatearNumero(fila.promedioSemanalMenu, 2)} {unidadAbreviatura}
              </td>
              <td style={{ textAlign: 'center' }}>{fila.mesesProgramados}</td>
              <td style={{ textAlign: 'right', fontWeight: 500 }}>
                {formatearNumero(fila.consumoTotalNMeses, 2)} {unidadAbreviatura}
              </td>
              <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--color-primary)' }}>
                {formatearNumero(fila.cantidadAdjudicar, 2)} {unidadAbreviatura}
              </td>
              <td style={{ textAlign: 'right', fontWeight: 600 }}>
                {fila.costoEstimado > 0 ? formatearNumero(fila.costoEstimado, 2) : '-'}
              </td>
              <td style={{ textAlign: 'center' }}>
                {fila.requiereAdjudicacion ? (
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
