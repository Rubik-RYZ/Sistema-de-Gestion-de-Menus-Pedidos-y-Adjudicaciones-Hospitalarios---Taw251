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
  DocumentArrowDownIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { 
  usePlan, 
  useTiemposComida, 
  useTiposDieta, 
  useElementosByPlan,
  useEliminarElemento,
  useCrearElemento,
  useActualizarElemento,
  useCategoriasPreparacion
} from '../../hooks/useMenu';
import { downloadMenuPdf } from '../../api/menu';
import { useAlimentos } from '../../hooks/useAlimentos';
import PanelEdicionPreparacion from '../../components/menu/PanelEdicionPreparacion';
import type { PlanMenu, ElementoMenu } from '../../types';
import { 
  ETIQUETAS_CATEGORIA_PREP, 
  ORDEN_DIAS_NUMERICO, 
  DIAS_SEMANA_ETIQUETAS 
} from '../../types';
import { formatearFecha, obtenerFechaDiaPlan, obtenerFechaYMDPlan } from '../../utils/formato';

export default function EditorPlanView() {
  const { idPlan } = useParams<{ idPlan: string }>();
  const navigate = useNavigate();
  
  const { data: plan, isLoading: isLoadingPlan } = usePlan(Number(idPlan));
  const { data: tiposDieta = [] } = useTiposDieta();
  const { data: tiemposComida = [] } = useTiemposComida();
  const { data: categoriasPrep = [] } = useCategoriasPreparacion();
  const { data: alimentos = [] } = useAlimentos();
  const { mutate: crearElemento } = useCrearElemento();
  const { mutate: actualizarElemento } = useActualizarElemento();
  
  const [semanaActiva, setSemanaActiva] = useState(1);
  const [verCantidades, setVerCantidades] = useState(false);
  const [prepEditando, setPrepEditando] = useState<{ dia: number, tiempo: number, elementoId?: number } | null>(null);

  const { data: elementos = [] } = useElementosByPlan(Number(idPlan), semanaActiva);
  const { mutate: eliminarElemento } = useEliminarElemento();

  const isNuevo = idPlan === 'nuevo';

  const planTarget = isNuevo ? null : plan;
  const tipoDieta = useMemo(() => 
    tiposDieta?.find((t) => t.id === planTarget?.tipoDietaId), 
  [planTarget?.tipoDietaId, tiposDieta]);

  if (isNuevo) return <div className="estado-vacio">Creación de plan no implementada en esta vista aún. Usa FormularioPlanView.</div>;
  if (isLoadingPlan) return <div className="estado-vacio">Cargando plan...</div>;
  if (!planTarget) return <div className="estado-vacio">Plan no encontrado</div>;

  const semanasList: number[] = Array.from({ length: planTarget.nSemanas || 4 }, (_, i) => i + 1);

  const getElementos = (diaNum: number, tiempoId: number) => {
    return elementos.filter(e => e.diaSemana === diaNum && e.tiempoComidaId === tiempoId);
  };
  const esFechaAnterior = (diaNum: number): boolean => {
    if (semanaActiva !== 1) return false;

    const fechaCelda = obtenerFechaYMDPlan(planTarget.fechaInicio, semanaActiva, diaNum);
    
    return fechaCelda < planTarget.fechaInicio;
  };
  const cerrarPanel = () => setPrepEditando(null);

  const handleDownloadPDF = async () => {
    try {
      const blob = await downloadMenuPdf(planTarget.id, semanaActiva);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `menu_semana${semanaActiva}_${planTarget.id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error descargando PDF:', error);
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <button className="btn-ghost" onClick={() => navigate('/menu')} style={{ padding: '7px 10px' }}>
          <ArrowLeftIcon style={{ width: 16, height: 16 }} />
        </button>
        <div>
          <h2 className="seccion-titulo" style={{ fontSize: 20 }}>{planTarget.nombre}</h2>
          <p className="seccion-subtitulo" style={{ fontSize: 13 }}>
            <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{tipoDieta?.nombre || 'Sin tipo'}</span>
            <span style={{ margin: '0 8px', color: 'var(--color-outline)' }}>|</span>
            {formatearFecha(planTarget.fechaInicio)}
          </p>
        </div>
      </div>

      <div className="card" style={{ padding: '12px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div className="paginador-semanas">
          <button onClick={() => setSemanaActiva(1)} disabled={semanaActiva === 1}><ChevronDoubleLeftIcon style={{ width: 14 }} /></button>
          <button onClick={() => setSemanaActiva(s => Math.max(1, s - 1))} disabled={semanaActiva === 1}><ChevronLeftIcon style={{ width: 14 }} /></button>
          <span style={{ fontWeight: 600, fontSize: 13, margin: '0 8px', color: 'var(--color-on-surface)' }}>Semana</span>
          {semanasList.map((n) => (
            <button 
              key={n} 
              className={semanaActiva === n ? 'semana-activa' : ''}
              onClick={() => setSemanaActiva(n)}
            >
              {n}
            </button>
          ))}
          <button onClick={() => setSemanaActiva(s => Math.min(semanasList.length, s + 1))} disabled={semanaActiva === semanasList.length}><ChevronRightIcon style={{ width: 14 }} /></button>
          <button onClick={() => setSemanaActiva(semanasList.length)} disabled={semanaActiva === semanasList.length}><ChevronDoubleRightIcon style={{ width: 14 }} /></button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <button
            className="btn-secundario"
            onClick={handleDownloadPDF}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <DocumentArrowDownIcon style={{ width: 16, height: 16 }} />
            PDF Semanal
          </button>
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
                {ORDEN_DIAS_NUMERICO.map((diaNum) => (
                  <th key={diaNum} style={{ width: 220, borderRight: '1px solid var(--color-surface-highest)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        {DIAS_SEMANA_ETIQUETAS[diaNum]}
                        <div style={{ fontSize: 10, fontWeight: 400, marginTop: 2, textTransform: 'none' }}>
                          {obtenerFechaDiaPlan(planTarget.fechaInicio, semanaActiva, diaNum)}
                        </div>
                      </div>
                      <button 
                        className="btn-ghost" 
                        style={{ padding: 4 }}
                        onClick={() => navigate(`/menu/${planTarget.id}/semana/${semanaActiva}/dia/${diaNum}`)}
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
              {tiemposComida.map((tiempo) => (
                <tr key={tiempo.id}>
                  <td style={{ 
                    fontWeight: 700, background: 'var(--color-surface-lowest)', 
                    borderRight: '1px solid var(--color-surface-highest)', borderBottom: '1px solid var(--color-surface-highest)',
                    position: 'sticky', left: 0, zIndex: 4, verticalAlign: 'top'
                  }}>
                    {tiempo.nombre}
                  </td>
                  {ORDEN_DIAS_NUMERICO.map((diaNum) => {
                    const diaElementos = getElementos(diaNum, tiempo.id);
                    return (
                      <td key={diaNum} style={{ 
                        verticalAlign: 'top', padding: '8px', 
                        borderRight: '1px solid var(--color-surface-highest)', borderBottom: '1px solid var(--color-surface-highest)',
                        background: 'var(--color-surface-lowest)'
                      }}>
                        
                        {esFechaAnterior(diaNum) ? (
                          <div style={{ color: 'var(--color-outline)', fontSize: 12, textAlign: 'center', padding: '8px' }}>
                            Inicia el {formatearFecha(planTarget.fechaInicio)}
                          </div>
                        ) : (
                      <>
                        {diaElementos.length === 0 && (
                          <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 11, fontStyle: 'italic' }}>Sin preparaciones</div>
                        )}
                        {diaElementos.map((elem, pIdx) => (
                          <div key={elem.id} style={{ 
                            background: 'var(--color-surface)', border: '1px solid var(--color-surface-high)',
                            borderRadius: 8, padding: '8px', marginBottom: pIdx === diaElementos.length - 1 ? 0 : 8,
                            position: 'relative'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 4 }}>
                              <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--color-on-surface)', lineHeight: 1.2 }}>
                                {elem.nombrePreparacion}
                              </div>
                              <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                                
                                <button className="btn-ghost" disabled={esFechaAnterior(diaNum)} style={{ padding: 3 }} onClick={() => setPrepEditando({ dia: diaNum, tiempo: tiempo.id, elementoId: elem.id })}><PencilSquareIcon style={{ width: 13, height: 13 }} /></button>

                                <button className="btn-ghost" disabled={esFechaAnterior(diaNum)} style={{ padding: 3 }} onClick={() => {
                                  if (confirm('¿Eliminar esta preparación del menú?')) eliminarElemento(elem.id);
                                }}><TrashIcon style={{ width: 13, height: 13, color: 'var(--color-error)' }} /></button>
                              </div>
                            </div>
                            <span style={{ 
                                display: 'inline-block', fontSize: 10, fontWeight: 700,
                                background: 'var(--color-surface-highest)', color: 'var(--color-on-surface-variant)',
                                padding: '2px 6px', borderRadius: 4, marginTop: 4, marginBottom: 6
                            }}>
                              {elem.categoriaPrepId ? ETIQUETAS_CATEGORIA_PREP[elem.categoriaPrepId] || 'Especial' : 'Sin categoría'}
                            </span>
                            <div style={{ fontSize: 11.5, color: 'var(--color-on-surface-variant)' }}>
                              {elem.comensales} comensales
                            </div>
                            {verCantidades && elem.ingredientes && elem.ingredientes.length > 0 && (
                              <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px dashed var(--color-outline-variant)' }}>
                                <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-outline)' }}>INGREDIENTES ({elem.ingredientes.length})</div>
                                {/* TODO: Renderizar nombres de alimentos usando useAlimentos */}
                                <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>
                                  Editar para ver el detalle de ingredientes
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                        <button 
                          className="btn-ghost" 
                          style={{ width: '100%', justifyContent: 'center', marginTop: diaElementos.length > 0 ? 8 : 0, border: '1px dashed var(--color-outline-variant)', borderRadius: 8, padding: '6px' }}
                          onClick={() => setPrepEditando({ dia: diaNum, tiempo: tiempo.id })}
                        >
                          <PlusIcon style={{ width: 14, height: 14 }} />
                          <span style={{ fontSize: 12 }}>Agregar</span>
                        </button>
                        </>
                      )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {prepEditando && (
         <PanelEdicionPreparacion
            abierto={!!prepEditando}
            elemento={elementos.find(e => e.id === prepEditando.elementoId)}
            alimentos={alimentos}
            categoriasPrep={categoriasPrep}
            onCerrar={cerrarPanel}
            onGuardar={async (data) => {
              if (prepEditando.elementoId) {
                actualizarElemento({ id: prepEditando.elementoId, data });
              } else {
                crearElemento({
                  ...data,
                  planMenuId: planTarget.id,
                  numeroSemana: semanaActiva,
                  diaSemana: prepEditando.dia,
                  tiempoComidaId: prepEditando.tiempo,
                  nombrePreparacion: data.nombrePreparacion || 'Sin nombre',
                  comensales: data.comensales || 0,
                  ingredientes: data.ingredientes as any
                } as any);
              }
            }}
         />
      )}
    </div>
  );
}
