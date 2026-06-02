import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  PlusIcon,
  PencilSquareIcon,
  DocumentDuplicateIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { usePlan } from '../../hooks/usePlanes';
import { useAlimentos } from '../../hooks/useAlimentos';
import type { PlanMenu, Preparacion } from '../../types';
import { 
  ETIQUETAS_CATEGORIA_PREP, 
  ORDEN_DIAS, 
  DIAS_SEMANA_ETIQUETAS 
} from '../../types';
import { 
  formatearFecha, 
  calcularCantidadTotal, 
  convertirAUnidadCompra, 
  obtenerFactor, 
  formatearNumero 
} from '../../utils/formato';
import categoriasData from '../../data/categorias.json';
import unidadesData from '../../data/unidades.json';
import PanelEdicionPreparacion from '../../components/menu/PanelEdicionPreparacion';

const TIPOS_DIETA = (categoriasData as any).tiposdieta;
const TIEMPOS_COMIDA = (categoriasData as any).tiemposComida;
const CATEGORIAS_PREP = (categoriasData as any).categoriasPreparacion;

const mapaUnidades: Record<number, string> = Object.fromEntries(
  (unidadesData as { id: number; abreviatura: string }[]).map((u) => [u.id, u.abreviatura])
);

export default function EditorPlanView() {
  const { idPlan } = useParams<{ idPlan: string }>();
  const navigate = useNavigate();
  const { data: plan, isLoading: isLoadingPlan } = usePlan(Number(idPlan));
  const { data: alimentos = [] } = useAlimentos();
  const [semanaActiva, setSemanaActiva] = useState(1);
  const [verCantidades, setVerCantidades] = useState(false);
  const [prepEditando, setPrepEditando] = useState<{ dia: number, tiempo: number, prep?: Preparacion } | null>(null);
  const isNuevo = idPlan === 'nuevo';

  const planNuevo: PlanMenu = {
    id: 999,
    idTipoDieta: 1,
    nombre: 'Nuevo Plan de Menú',
    fechaInicio: new Date().toISOString().split('T')[0],
    nSemanas: 4,
    recurrencia: 1,
    activo: true,
    estado: 'BORRADOR',
    semanas: Array.from({ length: 4 }).map((_, i) => ({
      id: i + 1, idPlan: 999, numeroSemana: i + 1, dias: []
    })),
    comensalesPorSemana: Array.from({ length: 4 }).map((_, i) => ({
      id: i + 1, idPlan: 999, numeroSemana: i + 1, nComensales: 100
    }))
  };

  const planTarget = isNuevo ? planNuevo : plan;
  const tipoDieta = useMemo(() => 
    TIPOS_DIETA?.find((t: any) => t.id === planTarget?.idTipoDieta), 
  [planTarget?.idTipoDieta]);

  if (!isNuevo && isLoadingPlan) return <div className="estado-vacio">Cargando plan...</div>;
  if (!planTarget) return <div className="estado-vacio">Plan no encontrado</div>;

  const semanas = planTarget.semanas || [];
  const semanaActual = semanas.find(s => s.numeroSemana === semanaActiva);
  const comensalSemana = planTarget.comensalesPorSemana?.find(c => c.numeroSemana === semanaActiva);
  const nComensales = comensalSemana?.nComensales || 0;

  const getPreparaciones = (diaIdx: number, tiempoId: number): Preparacion[] => {
    const dia = semanaActual?.dias?.find(d => d.diaSemana === diaIdx + 1);
    const asignacion = dia?.asignaciones?.find(a => a.idTiempoComida === tiempoId);
    return asignacion?.preparaciones || [];
  };

  const cerrarPanel = () => setPrepEditando(null);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <button className="btn-ghost" onClick={() => navigate('/menu')} style={{ padding: '7px 10px' }}>
          <ArrowLeftIcon style={{ width: 16, height: 16 }} />
        </button>
        <div>
          <h2 className="seccion-titulo" style={{ fontSize: 20 }}>{planTarget.nombre}</h2>
          <p className="seccion-subtitulo" style={{ fontSize: 13 }}>
            <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{tipoDieta?.nombre || 'Dieta'}</span>
            <span style={{ margin: '0 8px', color: 'var(--color-outline)' }}>|</span>
            {formatearFecha(planTarget.fechaInicio)} → {planTarget.fechaFin ? formatearFecha(planTarget.fechaFin) : '...'}
          </p>
        </div>
      </div>
      <div className="card" style={{ padding: '12px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div className="paginador-semanas">
          <button onClick={() => setSemanaActiva(1)} disabled={semanaActiva === 1}><ChevronDoubleLeftIcon style={{ width: 14 }} /></button>
          <button onClick={() => setSemanaActiva(s => Math.max(1, s - 1))} disabled={semanaActiva === 1}><ChevronLeftIcon style={{ width: 14 }} /></button>
          <span style={{ fontWeight: 600, fontSize: 13, margin: '0 8px', color: 'var(--color-on-surface)' }}>Semana</span>
          {Array.from({ length: planTarget.nSemanas }).map((_, i) => (
            <button 
              key={i} 
              className={semanaActiva === i + 1 ? 'semana-activa' : ''}
              onClick={() => setSemanaActiva(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button onClick={() => setSemanaActiva(s => Math.min(planTarget.nSemanas, s + 1))} disabled={semanaActiva === planTarget.nSemanas}><ChevronRightIcon style={{ width: 14 }} /></button>
          <button onClick={() => setSemanaActiva(planTarget.nSemanas)} disabled={semanaActiva === planTarget.nSemanas}><ChevronDoubleRightIcon style={{ width: 14 }} /></button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <label className="toggle-label">
            <div className="toggle-switch">
              <input type="checkbox" checked={verCantidades} onChange={e => setVerCantidades(e.target.checked)} />
              <span className="toggle-slider" />
            </div>
            Ver cantidades calculadas
          </label>
        </div>
      </div>
      <div className="card" style={{ flex: 1, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ overflowX: 'auto', overflowY: 'auto', flex: 1 }}>
          <table className="tabla-datos" style={{ minWidth: 1000, borderSpacing: 0 }}>
            <thead style={{ position: 'sticky', top: 0, zIndex: 5 }}>
              <tr>
                <th style={{ width: 140, background: 'var(--color-surface-dim)', borderRight: '1px solid var(--color-surface-highest)', position: 'sticky', left: 0, zIndex: 6 }}>
                  Tiempo de comida
                </th>
                {ORDEN_DIAS.map((dia, idx) => (
                  <th key={dia} style={{ width: 220, borderRight: '1px solid var(--color-surface-highest)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        {DIAS_SEMANA_ETIQUETAS[dia]}
                        <div style={{ fontSize: 10, fontWeight: 400, marginTop: 2, textTransform: 'none' }}>
                          Día {idx + 1}
                        </div>
                      </div>
                      <button 
                        className="btn-ghost" 
                        style={{ padding: 4 }}
                        onClick={() => navigate(`/menu/${planTarget.id}/dia/${idx + 1}`)}
                        title="Ver cantidades del día"
                      >
                        <DocumentDuplicateIcon style={{ width: 14, height: 14 }} />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIEMPOS_COMIDA && TIEMPOS_COMIDA.filter((t: { activo: boolean }) => t.activo).map((tiempo: { id: number; nombre: string }) => (
                <tr key={tiempo.id}>
                  <td style={{ 
                    fontWeight: 700, 
                    background: 'var(--color-surface-lowest)', 
                    borderRight: '1px solid var(--color-surface-highest)',
                    borderBottom: '1px solid var(--color-surface-highest)',
                    position: 'sticky', 
                    left: 0,
                    zIndex: 4,
                    verticalAlign: 'top'
                  }}>
                    {tiempo.nombre}
                  </td>
                  {ORDEN_DIAS.map((dia, idx) => {
                    const preps = getPreparaciones(idx, tiempo.id);
                    return (
                      <td key={dia} style={{ 
                        verticalAlign: 'top', 
                        padding: '8px', 
                        borderRight: '1px solid var(--color-surface-highest)',
                        borderBottom: '1px solid var(--color-surface-highest)',
                        background: 'var(--color-surface-lowest)'
                      }}>
                        {preps.map((p, pIdx) => (
                          <div key={p.id} style={{ 
                            background: 'var(--color-surface)', 
                            border: '1px solid var(--color-surface-high)',
                            borderRadius: 8, 
                            padding: '8px', 
                            marginBottom: pIdx === preps.length - 1 ? 0 : 8,
                            position: 'relative'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 4 }}>
                              <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--color-on-surface)', lineHeight: 1.2 }}>
                                {p.nombre}
                              </div>
                              <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                                <button className="btn-ghost" style={{ padding: 3 }} onClick={() => setPrepEditando({ dia: idx+1, tiempo: tiempo.id, prep: p })}><PencilSquareIcon style={{ width: 13, height: 13 }} /></button>
                                <button className="btn-ghost" style={{ padding: 3 }}><TrashIcon style={{ width: 13, height: 13, color: 'var(--color-error)' }} /></button>
                              </div>
                            </div>
                            <span style={{ 
                                display: 'inline-block', fontSize: 10, fontWeight: 700,
                                background: 'var(--color-surface-highest)', color: 'var(--color-on-surface-variant)',
                                padding: '2px 6px', borderRadius: 4, marginTop: 4, marginBottom: 6
                            }}>
                              {ETIQUETAS_CATEGORIA_PREP[p.categoriaPrep?.nombre || 'NORMAL']}
                            </span>
                            {p.ingredientes?.map(ing => {
                              const alimInfo = alimentos.find(a => a.id === ing.idAlimento);
                              const uniRacionInfo = mapaUnidades[alimInfo?.idUnidadRacion || 1];
                              const uniCompraInfo = mapaUnidades[alimInfo?.idUnidadCompra || 1];
                              let totalCalculadoStr = null;
                              if (verCantidades && alimInfo) {
                                const comensalesAplicados = p.nComensales && p.nComensales > 0 ? p.nComensales : nComensales;
                                const factor = obtenerFactor(alimInfo.factoresCorreccion || [], 'VALLE');
                                const totalRacion = calcularCantidadTotal(ing.cantidadPorComensal, comensalesAplicados, factor);
                                const totalCompra = convertirAUnidadCompra(totalRacion, alimInfo.gramosPorUnidadRacion, alimInfo.gramosPorUnidadCompra, alimInfo.multiploRedondeo);
                                totalCalculadoStr = `${formatearNumero(totalCompra, 2)} ${uniCompraInfo}`;
                              }
                              return (
                                <div key={ing.id} style={{ fontSize: 11.5, color: 'var(--color-on-surface-variant)', lineHeight: 1.4 }}>
                                  <span>• {alimInfo?.nombre} </span>
                                  <span style={{ fontWeight: 500, color: 'var(--color-on-surface)' }}>{ing.cantidadPorComensal} {uniRacionInfo}</span>
                                  {totalCalculadoStr && (
                                    <div style={{ fontSize: 10, color: 'var(--color-primary)', marginLeft: 8 }}>
                                      ↳ Total hoy: {totalCalculadoStr}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ))}
                        <button 
                          className="btn-ghost" 
                          style={{ width: '100%', justifyContent: 'center', marginTop: preps.length > 0 ? 8 : 0, border: '1px dashed var(--color-outline-variant)', borderRadius: 8, padding: '6px' }}
                          onClick={() => setPrepEditando({ dia: idx+1, tiempo: tiempo.id })}
                        >
                          <PlusIcon style={{ width: 14, height: 14 }} />
                          <span style={{ fontSize: 12 }}>Agregar</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <PanelEdicionPreparacion
         abierto={!!prepEditando}
         preparacion={prepEditando?.prep}
         alimentos={alimentos}
         mapaUnidades={mapaUnidades}
         categoriasPrep={CATEGORIAS_PREP}
         onCerrar={cerrarPanel}
         onGuardar={() => {}}
      />
    </div>
  );
}
