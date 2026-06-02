import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import { usePlan } from '../../hooks/usePlanes';
import { useAlimentos } from '../../hooks/useAlimentos';
import { nombreDiaSemana } from '../../utils/formato';
import TablaCantidadesDia from '../../components/menu/TablaCantidadesDia';

export default function CantidadesDiaView() {
  const { idPlan, diaSemana } = useParams<{ idPlan: string; diaSemana: string }>();
  const navigate = useNavigate();
  const diaS = Number(diaSemana);
  const { data: plan, isLoading } = usePlan(Number(idPlan));
  const { data: alimentos = [] } = useAlimentos();
  const numeroSemana = 1;
  const comensalSemana = plan?.comensalesPorSemana?.find(c => c.numeroSemana === numeroSemana);
  const nComensales = comensalSemana?.nComensales || 0;
  const diaMenu = useMemo(() => {
    const semana = plan?.semanas?.find(s => s.numeroSemana === numeroSemana);
    return semana?.dias?.find(d => d.diaSemana === diaS);
  }, [plan, numeroSemana, diaS]);

  if (isLoading) return <div className="estado-vacio">Cargando...</div>;
  if (!plan) return <div className="estado-vacio">Plan no encontrado</div>;

  const nombreDia = nombreDiaSemana(diaS);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn-ghost" onClick={() => navigate(`/menu/${plan.id}`)} style={{ padding: '7px 10px' }}>
          <ArrowLeftIcon style={{ width: 16, height: 16 }} />
        </button>
        <div>
          <h2 className="seccion-titulo" style={{ fontSize: 20 }}>
            Semana {numeroSemana} · {nombreDia}
          </h2>
          <p className="seccion-subtitulo" style={{ fontSize: 13 }}>
            Plan: <span style={{ fontWeight: 600, color: 'var(--color-on-surface)' }}>{plan.nombre}</span>
            <span style={{ margin: '0 8px', color: 'var(--color-outline)' }}>|</span>
            {nComensales} comensales
          </p>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <button className="btn-primario">
            <ClipboardDocumentListIcon style={{ width: 16, height: 16 }} />
            Generar o ir a pedido diario
          </button>
        </div>
      </div>
      {(!diaMenu || !diaMenu.asignaciones || diaMenu.asignaciones.length === 0) ? (
        <div className="card estado-vacio">
          <p>No hay preparaciones registradas para el {nombreDia}.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
           <TablaCantidadesDia 
              diaMenu={diaMenu} 
              alimentos={alimentos} 
              nComensales={nComensales} 
           />
        </div>
      )}
    </div>
  );
}
