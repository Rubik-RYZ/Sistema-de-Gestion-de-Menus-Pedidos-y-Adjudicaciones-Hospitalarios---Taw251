import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusIcon,
  CalendarDaysIcon,
  DocumentDuplicateIcon,
  ArchiveBoxIcon,
  PencilSquareIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';
import { usePlanes, useTiposDieta } from '../../hooks/useMenu';
import type { EstadoPlan, PlanMenu } from '../../types';
import { ETIQUETAS_ESTADO_PLAN } from '../../types';
import { colorEstadoPlan, formatearFecha } from '../../utils/formato';

/**
 * Calcula la fecha de fin a partir de la fecha de inicio, número de semanas y recurrencia.
 * @param fechaInicio - Fecha en formato YYYY-MM-DD
 * @param nSemanas - Duración en semanas del plan
 * @param recurrencia - Cada cuántas semanas se repite (ej. 1 = semanal)
 * @returns Fecha de fin en formato YYYY-MM-DD
 */
function calcularFechaFin(fechaInicio: string, nSemanas: number, recurrencia: number): string {
  // Parsear como UTC para evitar desfases horarios
  const [year, month, day] = fechaInicio.split('-').map(Number);
  const inicioUTC = new Date(Date.UTC(year, month - 1, day));
  
  // Sumar días: nSemanas * recurrencia * 7 - 1 (para que la última semana termine el día anterior)
  const diasTotales = nSemanas * recurrencia * 7 - 1;
  inicioUTC.setUTCDate(inicioUTC.getUTCDate() + diasTotales);
  
  // Devolver en formato YYYY-MM-DD
  return inicioUTC.toISOString().split('T')[0];
}

const FILTROS_ESTADO: { valor: string; etiqueta: string }[] = [
  { valor: 'TODOS',     etiqueta: 'Todos' },
  { valor: 'ACTIVO',    etiqueta: 'Activos' },
  { valor: 'BORRADOR',  etiqueta: 'Borradores' },
  { valor: 'VENCIDO',   etiqueta: 'Vencidos' },
  { valor: 'ARCHIVADO', etiqueta: 'Archivados' },
];

export default function ListaPlanesView() {
  const navigate = useNavigate();
  const { data: planes = [], isLoading, isError } = usePlanes();
  const { data: tiposDieta = [] } = useTiposDieta();
  const [filtroEstado,    setFiltroEstado]    = useState('TODOS');
  const [filtroTipoDieta, setFiltroTipoDieta] = useState('TODOS');

  const planesFiltrados = planes.filter((p) => {
    if (filtroEstado !== 'TODOS' && p.estado !== filtroEstado) return false;
    // 🔧 Corregido: usar camelCase 'tipoDietaId' en lugar de 'tipo_dieta_id'
    if (filtroTipoDieta !== 'TODOS' && String(p.tipoDietaId) !== filtroTipoDieta) return false;
    return true;
  });

  if (isLoading) return <div className="estado-vacio"><p>Cargando planes de menú...</p></div>;
  if (isError)   return <div className="estado-vacio"><p style={{color:'var(--color-error)'}}>Error cargando planes.</p></div>;

  return (
    <div>
      <div className="seccion-header">
        <div>
          <h2 className="seccion-titulo">Planificación del Menú</h2>
          <p className="seccion-subtitulo">
            {planesFiltrados.length} plan{planesFiltrados.length !== 1 ? 'es' : ''} encontrados
          </p>
        </div>
        <button className="btn-primario" onClick={() => navigate('/menu/nuevo')}>
          <PlusIcon />
          Nuevo plan de menú
        </button>
      </div>

      <div className="card" style={{ padding: '12px 20px', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <FunnelIcon style={{ width: 15, height: 15, color: 'var(--color-outline)', flexShrink: 0 }} />
          <div className="tabs" style={{ padding: '3px' }}>
            {FILTROS_ESTADO.map(({ valor, etiqueta }) => (
              <button
                key={valor}
                className={`tab-item${filtroEstado === valor ? ' activo' : ''}`}
                onClick={() => setFiltroEstado(valor)}
              >
                {etiqueta}
              </button>
            ))}
          </div>
          <select
            className="input-field"
            style={{ width: 'auto', paddingTop: 7, paddingBottom: 7 }}
            value={filtroTipoDieta}
            onChange={(e) => setFiltroTipoDieta(e.target.value)}
          >
            <option value="TODOS">Todos los tipos de dieta</option>
            {tiposDieta.map((t) => (
              <option key={t.id} value={String(t.id)}>{t.nombre}</option>
            ))}
          </select>
        </div>
      </div>

      {planesFiltrados.length === 0 ? (
        <div className="card estado-vacio">
          <CalendarDaysIcon />
          <p>No se encontraron planes con los filtros seleccionados.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {planesFiltrados.map((plan) => (
            <TarjetaPlan
              key={plan.id}
              plan={plan}
              tiposDieta={tiposDieta}
              onVer={() => navigate(`/menu/${plan.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TarjetaPlan({
  plan, tiposDieta, onVer,
}: {
  plan: PlanMenu;
  tiposDieta: { id: number; nombre: string }[];
  onVer: () => void;
}) {
  const tipoDieta = tiposDieta.find((t) => t.id === plan.tipoDietaId);
  // 🔧 Usar propiedades en camelCase: fechaInicio, nSemanas, recurrencia
  const fechaFin  = calcularFechaFin(plan.fechaInicio, plan.nSemanas, plan.recurrencia);

  return (
    <div
      className="card"
      style={{ display: 'flex', flexDirection: 'column', gap: 14, transition: 'transform 0.15s ease, box-shadow 0.15s ease', cursor: 'default' }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 16px 40px -4px rgba(22,30,14,0.12)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = '';
        (e.currentTarget as HTMLDivElement).style.boxShadow = '';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, color: 'var(--color-on-surface)', lineHeight: 1.35 }}>
          {plan.nombre}
        </h3>
        {plan.estado && (
          <span className={`badge ${colorEstadoPlan(plan.estado)}`} style={{ flexShrink: 0 }}>
            {ETIQUETAS_ESTADO_PLAN[plan.estado as EstadoPlan]}
          </span>
        )}
      </div>

      <div>
        <span className="badge" style={{ background: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)', fontSize: 12, padding: '3px 10px', borderRadius: 6 }}>
          {tipoDieta?.nombre ?? 'Sin tipo'}
        </span>
      </div>

      <div style={{ background: 'var(--color-surface-low)', borderRadius: 10, padding: '10px 14px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px' }}>
        {/* 🔧 Usar plan.fechaInicio (camelCase) */}
        <InfoFila etiqueta="Inicio"      valor={formatearFecha(plan.fechaInicio)} />
        <InfoFila etiqueta="Fin"         valor={formatearFecha(fechaFin)} />
        {/* 🔧 Usar plan.nSemanas (camelCase) */}
        <InfoFila etiqueta="Semanas"     valor={`${plan.nSemanas} sem.`} />
        <InfoFila etiqueta="Recurrencia" valor={`${plan.recurrencia}x`} />
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button className="btn-primario" style={{ flex: 1, justifyContent: 'center' }} onClick={onVer}>
          <PencilSquareIcon style={{ width: 14, height: 14 }} />
          Ver / Editar
        </button>
        <button className="btn-secundario" style={{ padding: '8px 10px' }} title="Copiar plan">
          <DocumentDuplicateIcon style={{ width: 15, height: 15 }} />
        </button>
        <button className="btn-ghost" style={{ padding: '8px 10px' }} title="Archivar">
          <ArchiveBoxIcon style={{ width: 15, height: 15 }} />
        </button>
      </div>
    </div>
  );
}

function InfoFila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <span style={{ fontSize: 10.5, color: 'var(--color-outline)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
        {etiqueta}
      </span>
      <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: 'var(--color-on-surface)' }}>{valor}</p>
    </div>
  );
}