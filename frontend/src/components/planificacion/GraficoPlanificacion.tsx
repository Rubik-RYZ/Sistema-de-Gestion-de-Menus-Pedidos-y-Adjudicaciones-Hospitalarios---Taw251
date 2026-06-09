import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { formatearNumero } from '../../utils/formato';
import type { FilaPlanificacionContrato } from '../../types';

interface Props {
  filas: FilaPlanificacionContrato[];
}

const COLORES = {
  saldo:      '#60e059',
  consumo:    '#5b9aff',
  adjudicar:  '#ff6b6b',
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div style={{
      background: 'var(--color-surface-container)',
      border: '1px solid rgba(189,203,181,0.3)',
      borderRadius: 8,
      padding: '10px 14px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
    }}>
      <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 6, color: 'var(--color-on-surface)' }}>{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} style={{ fontSize: 12, margin: '2px 0', color: entry.color }}>
          {entry.name}: <strong>{formatearNumero(entry.value, 2)}</strong>
        </p>
      ))}
    </div>
  );
};

export default function GraficoPlanificacion({ filas }: Props) {
  if (!filas || filas.length === 0) return null;

  const data = filas.map((fila) => ({   
    nombre: fila.nombre_alimento || `Alimento ${fila.alimento_id}`,
    'Saldo Actual': fila.saldo_disponible_dia ?? 0,
    'Consumo Proyectado': fila.consumo_total_n_meses_dia ?? 0,
    'A Adjudicar': fila.cantidad_adjudicar_dia ?? 0,
    requiere: fila.requiere_adjudicacion,
  }));

  return (
    <div className="card" style={{ padding: 24, marginBottom: 24 }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4, color: 'var(--color-on-surface)' }}>
        Análisis Comparativo por Alimento
      </h3>
      <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginBottom: 20 }}>
        Saldo disponible vs. consumo proyectado vs. cantidad a adjudicar (en unidad de día)
      </p>
      <ResponsiveContainer width="100%" height={340}>
        <BarChart data={data} margin={{ top: 5, right: 20, bottom: 60, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(189,203,181,0.15)" />
          <XAxis
            dataKey="nombre"
            tick={{ fontSize: 11, fill: 'var(--color-on-surface-variant)' }}
            angle={-35}
            textAnchor="end"
            interval={0}
          />
          <YAxis tick={{ fontSize: 11, fill: 'var(--color-on-surface-variant)' }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
          <Bar dataKey="Saldo Actual" fill={COLORES.saldo} radius={[4, 4, 0, 0]} />
          <Bar dataKey="Consumo Proyectado" fill={COLORES.consumo} radius={[4, 4, 0, 0]} />
          <Bar dataKey="A Adjudicar" fill={COLORES.adjudicar} radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.requiere ? COLORES.adjudicar : 'rgba(255,107,107,0.25)'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}