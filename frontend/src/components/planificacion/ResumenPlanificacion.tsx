import { formatearNumero } from '../../utils/formato';
import type { FilaPlanificacionContrato } from '../../types';
interface Props {
  filas: FilaPlanificacionContrato[];
  mesesProgramados: number;
  unidadAbreviatura?: string;
}
export default function ResumenPlanificacion({ filas, mesesProgramados, unidadAbreviatura = 'kg' }: Props) {
  if (filas.length === 0) return null;
  const totalSaldo = filas.reduce((acc, f) => acc + f.saldoDisponibleActual, 0);
  const totalConsumo = filas.reduce((acc, f) => acc + f.consumoTotalNMeses, 0);
  const totalAdjudicar = filas.reduce((acc, f) => acc + f.cantidadAdjudicar, 0);
  const totalCosto = filas.reduce((acc, f) => acc + f.costoEstimado, 0);
  const filasRequiere = filas.filter((f) => f.requiereAdjudicacion).length;
  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', 
      gap: 16, 
      marginBottom: 24 
    }}>
      <div className="card" style={{ padding: 20 }}>
        <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Período
        </p>
        <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-on-surface)' }}>
          {mesesProgramados} {mesesProgramados === 1 ? 'mes' : 'meses'}
        </p>
        <p style={{ fontSize: 12, color: 'var(--color-outline)' }}>
          ~{(mesesProgramados * 4.33).toFixed(1)} semanas
        </p>
      </div>
      <div className="card" style={{ padding: 20 }}>
        <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Saldo Disponible
        </p>
        <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-on-surface)' }}>
          {formatearNumero(totalSaldo, 1)} {unidadAbreviatura}
        </p>
        <p style={{ fontSize: 12, color: 'var(--color-outline)' }}>
          En {filas.length} alimentos
        </p>
      </div>
      <div className="card" style={{ padding: 20 }}>
        <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Consumo Proyectado
        </p>
        <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-on-surface)' }}>
          {formatearNumero(totalConsumo, 1)} {unidadAbreviatura}
        </p>
        <p style={{ fontSize: 12, color: 'var(--color-outline)' }}>
          Según menú planificado
        </p>
      </div>
      <div className="card" style={{ padding: 20 }}>
        <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          A Adjudicar
        </p>
        <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-primary)' }}>
          {formatearNumero(totalAdjudicar, 1)} {unidadAbreviatura}
        </p>
        <p style={{ fontSize: 12, color: 'var(--color-outline)' }}>
          {filasRequiere} de {filas.length} requieren
        </p>
      </div>
      <div className="card" style={{ padding: 20 }}>
        <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Costo Estimado
        </p>
        <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-on-surface)' }}>
          {formatearNumero(totalCosto, 2)} Bs.
        </p>
        <p style={{ fontSize: 12, color: 'var(--color-outline)' }}>
          Adjudicación adicional
        </p>
      </div>
    </div>
  );
}
