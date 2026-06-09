import type { FilaPlanificacionContrato } from "../types";
import api from "../lib/axios";

export interface ParametrosPlanificacion {
  idCategoria: number;
  mesesProgramados: number;
}

export async function calcularPlanificacion(
  params: ParametrosPlanificacion,
): Promise<FilaPlanificacionContrato[]> {
  try {
    const { data } = await api.post("/planificacion/calcular", params);
    return data;
  } catch (error) {
    console.error("Error calculando planificación:", error);
    return [];
  }
}
