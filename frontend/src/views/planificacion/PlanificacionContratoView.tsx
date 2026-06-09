import { DocumentArrowDownIcon } from '@heroicons/react/24/outline';
import SelectoresPlanificacion from '../../components/planificacion/SelectoresPlanificacion';
import TablaPlanificacion from '../../components/planificacion/TablaPlanificacion';
import ResumenPlanificacion from '../../components/planificacion/ResumenPlanificacion';
import GraficoPlanificacion from '../../components/planificacion/GraficoPlanificacion';
import { usePlanificacion } from '../../hooks/usePlanificacion';
export default function PlanificacionContratoView() {
  const {
    filas,
    cargando,
    error,
    parametros,
    calcular,
  } = usePlanificacion();
  const handleCalcular = (idCategoria: number, mesesProgramados: number) => {
    calcular({ idCategoria, mesesProgramados });
  };
  return (
    <div>
      <div className="seccion-header">
        <div>
          <h2 className="seccion-titulo">Planificación de Nuevo Contrato</h2>
          <p className="seccion-subtitulo">
            Calcule las cantidades a adjudicar por categoría de insumo según el consumo proyectado del menú.
          </p>
        </div>
        {filas.length > 0 && (
          <div style={{ marginLeft: 'auto' }}>
            <button className="btn-secundario">
              <DocumentArrowDownIcon style={{ width: 16, height: 16 }} />
              Exportar a Excel
            </button>
          </div>
        )}
      </div>
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--color-on-surface)' }}>
          Parámetros de Planificación
        </h3>
        <SelectoresPlanificacion onCalcular={handleCalcular} cargando={cargando} />
      </div>
      {error && (
        <div className="card" style={{ background: 'var(--color-error-container)', color: 'var(--color-on-error-container)', marginBottom: 16 }}>
          <p style={{ fontWeight: 500 }}>Error: {error}</p>
        </div>
      )}
      {parametros && filas.length > 0 && (
        <>
          <ResumenPlanificacion
            filas={filas}
            mesesProgramados={parametros.mesesProgramados}
          />
          <GraficoPlanificacion filas={filas} />
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: 'var(--color-on-surface-variant)' }}>
            Detalle por Alimento — {filas.length} registros
          </h3>
          <TablaPlanificacion filas={filas} mesesProgramados={parametros.mesesProgramados} />
        </>
      )}
      {!parametros && filas.length === 0 && !cargando && (
        <div className="card estado-vacio">
          <p>
            Ingrese datos
          </p>
        </div>
      )}
    </div>
  );
}
