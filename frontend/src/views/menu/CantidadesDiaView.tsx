import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import { usePlan, useElementosByPlan, useTiemposComida} from '../../hooks/useMenu';
import { useAlimentos } from '../../hooks/useAlimentos';
import { nombreDiaSemana, obtenerFechaYMDPlan } from '../../utils/formato';
import TablaCantidadesDia from '../../components/menu/TablaCantidadesDia';

export default function CantidadesDiaView() {
  const { idPlan, semana, diaSemana } = useParams<{ idPlan: string; semana: string; diaSemana: string }>();
  const navigate = useNavigate();
  const diaS = Number(diaSemana);
  const numeroSemana = semana ? parseInt(semana) : 1;
  
  const { data: plan, isLoading: isLoadingPlan } = usePlan(Number(idPlan));
  const { data: alimentos = [] } = useAlimentos();
  const { data: tiemposComida = [] } = useTiemposComida();
  

  
  const { data: elementosSemana = [], isLoading: isLoadingElem } = useElementosByPlan(Number(idPlan), numeroSemana);
  
  // Filtramos solo los elementos del día específico
  const elementosDia = elementosSemana.filter(e => e.diaSemana === diaS);

  // Por ahora dejamos fijo el número de comensales, aunque en la BD se guarda por elemento
  const nComensales = 30;

  if (isLoadingPlan || isLoadingElem) return <div className="estado-vacio">Cargando...</div>;
  if (!plan) return <div className="estado-vacio">Plan no encontrado</div>;

  const nombreDia = nombreDiaSemana(diaS);
  const fechaCalculada = obtenerFechaYMDPlan(plan.fechaInicio, numeroSemana, diaS);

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
          <button className="btn-primario" onClick={() => {
            const fechaCalculada = obtenerFechaYMDPlan(plan.fechaInicio, numeroSemana, diaS);
            navigate(`/pedidos/diario/${fechaCalculada}`);
          }}>
            <ClipboardDocumentListIcon style={{ width: 16, height: 16 }} />
            Generar o ir a pedido diario
          </button>
        </div>
      </div>
      {elementosDia.length === 0 ? (
        <div className="card estado-vacio">
          <p>No hay preparaciones registradas para el {nombreDia}.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
           <TablaCantidadesDia 
              elementos={elementosDia} 
              alimentos={alimentos} 
              nComensales={nComensales} 
              tiemposComida={tiemposComida}
           />
        </div>
      )}
    </div>
  );
}
