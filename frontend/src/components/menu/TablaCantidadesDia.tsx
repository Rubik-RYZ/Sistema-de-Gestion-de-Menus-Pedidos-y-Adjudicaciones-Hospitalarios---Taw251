import React, { useMemo } from 'react';
import type { DiaMenu, Alimento } from '../../types';
import { 
  obtenerFactor, 
  calcularCantidadTotal, 
  convertirAUnidadCompra,
  formatearBs,
  formatearNumero
} from '../../utils/formato';
import unidadesData from '../../data/unidades.json';
import categoriasData from '../../data/categorias.json';

const mapaUnidades: Record<number, { nombre: string; abreviatura: string }> = Object.fromEntries(
  (unidadesData as { id: number; nombre: string; abreviatura: string }[]).map(u => [u.id, u])
);

const TIEMPOS_COMIDA = (categoriasData as any).tiemposcomida as { id: number; nombre: string }[];

interface Props {
  diaMenu: DiaMenu;
  alimentos: Alimento[];
  nComensales: number;
}

interface FilaCalculada {
  idIngrediente: number;
  nombrePreparacion: string;
  alimento: Alimento;
  cantidadPorComensal: number;
  unidadRacionAbr: string;
  totalRacion: number;
  unidadCompraAbr: string;
  totalCompraRedondeado: number;
  costoEstimado: number;
}

export default function TablaCantidadesDia({ diaMenu, alimentos, nComensales }: Props) {
  const regionActiva = 'VALLE';

  const datosPorTiempoComida = useMemo(() => {
    const agrupado: Record<number, { nombreTiempo: string; filas: FilaCalculada[]; costoTotalTiempo: number }> = {};
    const asignaciones = diaMenu.asignaciones || [];
    asignaciones.forEach((asignacion) => {
      const idTiempo = asignacion.idTiempoComida;
      const nombreTiempo = TIEMPOS_COMIDA.find(t => t.id === idTiempo)?.nombre || 'Desconocido';
      if (!agrupado[idTiempo]) {
        agrupado[idTiempo] = { nombreTiempo, filas: [], costoTotalTiempo: 0 };
      }
      const preparaciones = asignacion.preparaciones || [];
      preparaciones.forEach((prep) => {
        const ingredientes = prep.ingredientes || [];
        const comensalesAplicados = prep.nComensales && prep.nComensales > 0 ? prep.nComensales : nComensales;
        ingredientes.forEach((ing) => {
          const alimento = alimentos.find(a => a.id === ing.idAlimento);
          if (!alimento) return;
          const factor = obtenerFactor(alimento.factoresCorreccion || [], regionActiva);
          const totalRacion = calcularCantidadTotal(ing.cantidadPorComensal, comensalesAplicados, factor);
          const totalCompra = convertirAUnidadCompra(
            totalRacion, 
            alimento.gramosPorUnidadRacion, 
            alimento.gramosPorUnidadCompra, 
            alimento.multiploRedondeo
          );
          const costoEstimado = totalCompra * (alimento.precioReferencia || 0);
          agrupado[idTiempo].filas.push({
            idIngrediente: ing.id,
            nombrePreparacion: prep.nombre + (prep.nComensales ? ` (${comensalesAplicados} pac.)` : ''),
            alimento,
            cantidadPorComensal: ing.cantidadPorComensal,
            unidadRacionAbr: mapaUnidades[alimento.idUnidadRacion]?.abreviatura || '',
            totalRacion,
            unidadCompraAbr: mapaUnidades[alimento.idUnidadCompra]?.abreviatura || '',
            totalCompraRedondeado: totalCompra,
            costoEstimado
          });
          agrupado[idTiempo].costoTotalTiempo += costoEstimado;
        });
      });
    });
    return agrupado;
  }, [diaMenu, alimentos, nComensales, regionActiva]);

  const tiemposOrdenados = Object.values(datosPorTiempoComida).filter(t => t.filas.length > 0);
  const granTotalCosto = tiemposOrdenados.reduce((sum, t) => sum + t.costoTotalTiempo, 0);

  if (tiemposOrdenados.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-on-surface-variant)' }}>
        No hay ingredientes registrados para calcular en este día.
      </div>
    );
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
              <th style={{ textAlign: 'right', background: 'var(--color-surface-container)' }}>A Solicitar (Compra)</th>
              <th style={{ textAlign: 'right' }}>Costo Estimado</th>
            </tr>
          </thead>
          <tbody>
            {tiemposOrdenados.map((grupo, idx) => (
              <React.Fragment key={idx}>
                <tr>
                  <td colSpan={6} style={{ 
                    background: 'var(--color-surface-dim)', 
                    fontWeight: 700, 
                    color: 'var(--color-primary)',
                    padding: '8px 12px',
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                  }}>
                    {grupo.nombreTiempo}
                  </td>
                </tr>
                {grupo.filas.map((fila, fIdx) => (
                  <tr key={fila.idIngrediente} style={fIdx === grupo.filas.length - 1 ? { borderBottom: '2px solid var(--color-surface-dim)' } : {}}>
                    <td style={{ color: 'var(--color-on-surface-variant)', fontSize: 12 }}>
                      {fila.nombrePreparacion}
                    </td>
                    <td style={{ fontWeight: 500 }}>
                      {fila.alimento.nombre}
                    </td>
                    <td style={{ textAlign: 'right', color: 'var(--color-on-surface-variant)' }}>
                      {fila.cantidadPorComensal} {fila.unidadRacionAbr}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 500 }}>
                      {formatearNumero(fila.totalRacion, 2)} {fila.unidadRacionAbr}
                    </td>
                    <td style={{ textAlign: 'right', background: 'var(--color-surface-low)', fontWeight: 700, color: 'var(--color-primary)' }}>
                      {formatearNumero(fila.totalCompraRedondeado, 2)} {fila.unidadCompraAbr}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      {fila.costoEstimado > 0 ? formatearBs(fila.costoEstimado) : '—'}
                    </td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{
        background: 'var(--color-surface-container)',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTop: '1px solid var(--color-outline-variant)'
      }}>
        <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 13 }}>
          Costo total proyectado para el día, basado en {nComensales} comensales (Región: {regionActiva}).
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-outline)' }}>
            Costo Total:
          </span>
          <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--color-primary)' }}>
            {formatearBs(granTotalCosto)}
          </span>
        </div>
      </div>
    </>
  );
}
