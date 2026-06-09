import { formatearNumero } from '../../utils/formato';
import type { FilaPlanificacionContrato } from '../../types';

interface Props {
  filas: FilaPlanificacionContrato[];
  mesesProgramados: number;
}

export default function ResumenPlanificacion({ filas, mesesProgramados }: Props) {
  if (filas.length === 0) return null;

  // Sumas en las unidades correspondientes
  const totalSaldoCompra = filas.reduce((acc, f) => acc + (f.saldo_disponible_compra || 0), 0);
  const totalConsumoDia = filas.reduce((acc, f) => acc + (f.consumo_total_n_meses_dia || 0), 0);
  const totalAdjudicarCompra = filas.reduce((acc, f) => acc + (f.cantidad_adjudicar_compra || 0), 0);
  const totalCosto = filas.reduce((acc, f) => acc + (f.costo_estimado || 0), 0);
  const filasRequiere = filas.filter((f) => f.requiere_adjudicacion).length;

  // Unidades (tomamos de la primera fila, asumiendo homogeneidad)
  const unidadCompra = filas[0]?.unidad_compra ?? '?';
  const unidadDia = filas[0]?.unidad_dia ?? '?';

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
          Saldo Disponible (Compra)
        </p>
        <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-on-surface)' }}>
          {formatearNumero(totalSaldoCompra, 1)} {unidadCompra}
        </p>
        <p style={{ fontSize: 12, color: 'var(--color-outline)' }}>
          En {filas.length} alimentos
        </p>
      </div>
      <div className="card" style={{ padding: 20 }}>
        <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Consumo Proyectado (Día)
        </p>
        <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-on-surface)' }}>
          {formatearNumero(totalConsumoDia, 1)} {unidadDia}
        </p>
        <p style={{ fontSize: 12, color: 'var(--color-outline)' }}>
          Según menú planificado
        </p>
      </div>
      <div className="card" style={{ padding: 20 }}>
        <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          A Adjudicar (Compra)
        </p>
        <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-primary)' }}>
          {formatearNumero(totalAdjudicarCompra, 1)} {unidadCompra}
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