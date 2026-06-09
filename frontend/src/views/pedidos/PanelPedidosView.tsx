import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDaysIcon,
  ClipboardDocumentCheckIcon,
  ShoppingBagIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { usePedidoDiario } from '../../hooks/usePedidos';
import { useTiposContrato } from '../../hooks/useContratos';

export default function PanelPedidosView() {
  const navigate = useNavigate();
  const [fechaSeleccionada, setFechaSeleccionada] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [semanaSeleccionada, setSemanaSeleccionada] = useState<number>(1); // TODO: get current week dynamically

  const { data: pedidoDiario, isLoading: cargandoDiario } = usePedidoDiario(fechaSeleccionada);
  const { data: tiposContrato = [], isLoading: cargandoTipos } = useTiposContrato();

  const handleIrPedidoDiario = () => {
    navigate(`/pedidos/diario/${fechaSeleccionada}`);
  };

  const handleIrPedidoSemanal = (tipoContratoId: number) => {
    navigate(`/pedidos/semanal/${semanaSeleccionada}/tipo/${tipoContratoId}`);
  };

  return (
    <div>
      <div className="seccion-header">
        <div>
          <h2 className="seccion-titulo">Panel de Pedidos</h2>
          <p className="seccion-subtitulo">Gestione las solicitudes diarias a economato y semanales a proveedores.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* SECCIÓN A: PEDIDO DIARIO */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ background: 'var(--color-primary-container)', padding: 8, borderRadius: 8 }}>
              <CalendarDaysIcon style={{ width: 24, height: 24, color: 'var(--color-primary)' }} />
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-primary)' }}>
              Pedido Diario a Economato
            </h3>
          </div>
          <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', marginBottom: 20 }}>
            Genera la lista consolidada de ingredientes necesarios para todas las dietas y preparaciones del día seleccionado.
          </p>

          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="input-label">Seleccionar fecha</label>
            <input
              type="date"
              className="input-field"
              value={fechaSeleccionada}
              onChange={(e) => setFechaSeleccionada(e.target.value)}
            />
          </div>

          <div style={{ background: 'var(--color-surface-container)', padding: 16, borderRadius: 12, border: '1px solid rgba(189,203,181,0.2)' }}>
            {cargandoDiario ? (
              <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>Buscando pedido...</p>
            ) : pedidoDiario ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span className={`badge ${pedidoDiario.estado === 'EMITIDO' ? 'badge-activo' : 'badge-general'}`}>
                    {pedidoDiario.estado}
                  </span>
                  <p style={{ fontSize: 13, marginTop: 8, color: 'var(--color-on-surface-variant)' }}>
                    Ya existe un pedido generado para esta fecha.
                  </p>
                </div>
                <button className="btn-primario" onClick={handleIrPedidoDiario}>
                  Ver / Editar <ArrowRightIcon style={{ width: 14 }} />
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span className="badge badge-vencido" style={{ background: 'var(--color-surface-highest)', color: 'var(--color-on-surface-variant)' }}>
                    SIN GENERAR
                  </span>
                  <p style={{ fontSize: 13, marginTop: 8, color: 'var(--color-on-surface-variant)' }}>
                    No hay pedidos para este día.
                  </p>
                </div>
                <button className="btn-primario" onClick={handleIrPedidoDiario}>
                  Generar Nuevo <PlusIcon style={{ width: 14 }} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* SECCIÓN B: PEDIDO SEMANAL */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ background: 'var(--color-primary-container)', padding: 8, borderRadius: 8 }}>
              <ShoppingBagIcon style={{ width: 24, height: 24, color: 'var(--color-primary)' }} />
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-primary)' }}>
              Pedidos Semanales a Proveedores
            </h3>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', margin: 0, maxWidth: 200 }}>
              Genera los lotes de pedido por categoría descontando del contrato activo.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label className="input-label" style={{ margin: 0 }}>Semana Nº:</label>
              <input
                type="number" min="1" max="5"
                className="input-field"
                style={{ width: 70, padding: '4px 8px' }}
                value={semanaSeleccionada}
                onChange={(e) => setSemanaSeleccionada(parseInt(e.target.value))}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            {cargandoTipos ? (
              <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>Cargando categorías de contrato...</p>
            ) : (
              tiposContrato.map((tc) => (
                <div key={tc.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: 'var(--color-surface-container)', padding: '12px 16px', 
                  borderRadius: 8, border: '1px solid rgba(189,203,181,0.2)'
                }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{tc.nombre}</h4>
                    <p style={{ margin: '4px 0 0 0', fontSize: 11, color: 'var(--color-on-surface-variant)' }}>
                      Días entrega: {tc.diasEntrega?.map(d => d.diaSemana).join(', ') || 'No config.'}
                    </p>
                  </div>
                  <button className="btn-ghost" style={{ padding: '6px 12px' }} onClick={() => handleIrPedidoSemanal(tc.id)}>
                    Gestionar <ArrowRightIcon style={{ width: 14, marginLeft: 4 }} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PlusIcon(props: any) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}
