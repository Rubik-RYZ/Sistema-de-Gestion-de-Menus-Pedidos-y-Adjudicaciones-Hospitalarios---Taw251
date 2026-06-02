import { useState, useCallback } from 'react';
import { calcularPlanificacion } from '../api/planificacion';
import type { ParametrosPlanificacion } from '../api/planificacion';
import type { FilaPlanificacionContrato } from '../types';
interface UsePlanificacionReturn {
  filas: FilaPlanificacionContrato[];
  cargando: boolean;
  error: string | null;
  parametros: ParametrosPlanificacion | null;
  calcular: (params: ParametrosPlanificacion) => Promise<void>;
  costoTotal: number;
  cantidadTotalAdjudicar: number;
  filasQueRequieren: number;
}
export function usePlanificacion(): UsePlanificacionReturn {
  const [filas, setFilas] = useState<FilaPlanificacionContrato[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parametros, setParametros] = useState<ParametrosPlanificacion | null>(null);
  const calcular = useCallback(async (params: ParametrosPlanificacion) => {
    setCargando(true);
    setError(null);
    setParametros(params);
    try {
      const resultado = await calcularPlanificacion(params);
      setFilas(resultado);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al calcular planificación');
      setFilas([]);
    } finally {
      setCargando(false);
    }
  }, []);
  const costoTotal = filas.reduce((acc, f) => acc + f.costoEstimado, 0);
  const cantidadTotalAdjudicar = filas.reduce((acc, f) => acc + f.cantidadAdjudicar, 0);
  const filasQueRequieren = filas.filter((f) => f.requiereAdjudicacion).length;
  return {
    filas,
    cargando,
    error,
    parametros,
    calcular,
    costoTotal,
    cantidadTotalAdjudicar,
    filasQueRequieren,
  };
}
