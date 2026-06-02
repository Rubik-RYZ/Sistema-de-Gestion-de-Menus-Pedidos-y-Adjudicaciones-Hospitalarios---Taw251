import type { Contrato, FilaPlanificacionContrato } from "../types";
export interface ParametrosPlanificacion {
  idCategoria: number;
  mesesProgramados: number;
  idContratoActivo?: number;
}
export async function calcularPlanificacion(
  params: ParametrosPlanificacion,
): Promise<FilaPlanificacionContrato[]> {
  const semanasPorMes = 4.33;
  const mockContrato: Contrato = {
    id: 1,
    idCategoriaProveedor: params.idCategoria,
    nombreProveedor: "Distribuidora XYZ",
    fechaInicio: "2026-01-01",
    fechaFin: "2026-12-31",
    activo: true,
    estado: "ACTIVO",
  };
  const mockFilas: FilaPlanificacionContrato[] = [
    {
      idAlimento: 1,
      saldoDisponibleActual: 250,
      promedioSemanalMenu: 12.5,
      mesesProgramados: params.mesesProgramados,
      consumoTotalNMeses: 12.5 * semanasPorMes * params.mesesProgramados,
      cantidadAdjudicar: Math.max(
        0,
        12.5 * semanasPorMes * params.mesesProgramados - 250,
      ),
      costoEstimado: 0,
      requiereAdjudicacion: true,
    },
    {
      idAlimento: 2,
      saldoDisponibleActual: 500,
      promedioSemanalMenu: 8.0,
      mesesProgramados: params.mesesProgramados,
      consumoTotalNMeses: 8.0 * semanasPorMes * params.mesesProgramados,
      cantidadAdjudicar: Math.max(
        0,
        8.0 * semanasPorMes * params.mesesProgramados - 500,
      ),
      costoEstimado: 0,
      requiereAdjudicacion: true,
    },
    {
      idAlimento: 3,
      saldoDisponibleActual: 1000,
      promedioSemanalMenu: 15.0,
      mesesProgramados: params.mesesProgramados,
      consumoTotalNMeses: 15.0 * semanasPorMes * params.mesesProgramados,
      cantidadAdjudicar: Math.max(
        0,
        15.0 * semanasPorMes * params.mesesProgramados - 1000,
      ),
      costoEstimado: 0,
      requiereAdjudicacion: false,
    },
  ];
  mockFilas.forEach((fila) => {
    if (fila.cantidadAdjudicar > 0 && mockContrato) {
      fila.costoEstimado = fila.cantidadAdjudicar * 10; // mock precio
    }
  });
  return Promise.resolve(mockFilas);
}
