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
import { usePlanes } from '../../hooks/usePlanes';
import type { EstadoPlan, PlanMenu } from '../../types';
import { ETIQUETAS_ESTADO_PLAN } from '../../types';
import { colorEstadoPlan, formatearFecha } from '../../utils/formato';
import categoriasData from '../../data/categorias.json';

const TIPOS_DIETA = (categoriasData as any).tiposdieta as {
  id: number; nombre: string; activo: boolean;
}[];

function calcularFechaFin(fechaInicio: string, nSemanas: number, recurrencia: number): string {
  const inicio = new Date(fechaInicio + 'T00:00:00');
  inicio.setDate(inicio.getDate() + nSemanas * recurrencia * 7 - 1);
  return inicio.toISOString().split('T')[0];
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
  const { data: planes = [], isLoading } = usePlanes();
  const [filtroEstado,     setFiltroEstado]     = useState('TODOS');
  const [filtroTipoDieta,  setFiltroTipoDieta]  = useState('TODOS');

  const planesFiltrados = planes.filter((p) => {
    if (filtroEstado    !== 'TODOS' && p.estado    !== filtroEstado)                   return false;
    if (filtroTipoDieta !== 'TODOS' && String(p.idTipoDieta) !== filtroTipoDieta)      return false;
    return true;
  });

  if (isLoading) {
    return (
      <div className="estado-vacio">
        <p>Cargando planes de menú...</p>
      </div>
    );
  }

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
            {TIPOS_DIETA.map((t) => (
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
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: 16,
        }}>
          {planesFiltrados.map((plan) => (
            <TarjetaPlan
              key={plan.id}
              plan={plan}
              onVer={() => navigate(`/menu/${plan.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TarjetaPlan({ plan, onVer }: { plan: PlanMenu; onVer: () => void }) {
  const tipoDieta = TIPOS_DIETA.find((t) => t.id === plan.idTipoDieta);
  const fechaFin  = calcularFechaFin(plan.fechaInicio, plan.nSemanas, plan.recurrencia);
  const comensalesS1 = plan.comensalesPorSemana?.find((c) => c.numeroSemana === 1)?.nComensales ?? '—';

  return (
    <div className="card" style={{
      display: 'flex', flexDirection: 'column', gap: 14,
      transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      cursor: 'default',
    }}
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
        <h3 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 15, fontWeight: 700,
          color: 'var(--color-on-surface)',
          lineHeight: 1.35,
        }}>
          {plan.nombre}
        </h3>
        <span className={`badge ${colorEstadoPlan(plan.estado)}`} style={{ flexShrink: 0 }}>
          {ETIQUETAS_ESTADO_PLAN[plan.estado as EstadoPlan]}
        </span>
      </div>
      <div>
        <span
          className="badge"
          style={{
            ...badgeDietaStyle(tipoDieta?.nombre ?? ''),
            fontSize: 12, padding: '3px 10px', borderRadius: 6,
          }}
        >
          {tipoDieta?.nombre ?? 'N/D'}
        </span>
      </div>
      <div style={{
        background: 'var(--color-surface-low)',
        borderRadius: 10, padding: '10px 14px',
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px',
      }}>
        <InfoFila etiqueta="Inicio"       valor={formatearFecha(plan.fechaInicio)} />
        <InfoFila etiqueta="Fin"          valor={formatearFecha(fechaFin)} />
        <InfoFila etiqueta="Semanas"      valor={`${plan.nSemanas} sem.`} />
        <InfoFila etiqueta="Recurrencia"  valor={`${plan.recurrencia}x`} />
        <InfoFila etiqueta="Comensales"   valor={`${comensalesS1} pac.`} />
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

function badgeDietaStyle(nombre: string): React.CSSProperties {
  const map: Record<string, React.CSSProperties> = {
    BLANDA:        { background: '#e0f2fe', color: '#0369a1' },
    CORRIENTE:     { background: '#ede9fe', color: '#6d28d9' },
    LIQUIDA:       { background: '#cffafe', color: '#0e7490' },
    HIPOGRASA:     { background: '#ffedd5', color: '#c2410c' },
    HIPOSODICA:    { background: '#fce7f3', color: '#be185d' },
    DIABETICO:     { background: '#fee2e2', color: '#b91c1c' },
    ULCERA:        { background: '#fef9c3', color: '#854d0e' },
    RICA_EN_HIERRO:{ background: '#fef2f2', color: '#991b1b' },
  };
  return map[nombre.toUpperCase()] ?? { background: 'var(--color-surface-highest)', color: 'var(--color-on-surface-variant)' };
}
