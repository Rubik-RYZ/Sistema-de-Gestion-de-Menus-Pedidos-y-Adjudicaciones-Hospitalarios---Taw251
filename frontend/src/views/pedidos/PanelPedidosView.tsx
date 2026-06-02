import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardDocumentCheckIcon, ShoppingCartIcon, CalendarIcon } from '@heroicons/react/24/outline';
import { ETIQUETAS_CATEGORIA } from '../../types';

const CATEGORIAS = ['CARNES', 'FRESCOS', 'LACTEOS_YOGURT', 'SECOS', 'PANADERIA'] as const;

export default function PanelPedidosView() {
  const navigate = useNavigate();
  const [fechaDiaria, setFechaDiaria] = useState(new Date().toISOString().split('T')[0]);
  const [semanaActiva, setSemanaActiva] = useState(1);

  return (
    <div>
      <div className="seccion-header">
        <div>
          <h2 className="seccion-titulo">Panel de Pedidos a Economato</h2>
          <p className="seccion-subtitulo">Gestión de requerimientos diarios y despachos semanales</p>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(340px, 2fr)', gap: 24, alignItems: 'start' }}>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ background: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)', padding: 8, borderRadius: 8 }}>
              <ClipboardDocumentCheckIcon style={{ width: 24, height: 24 }} />
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-on-surface)' }}>Pedido de Uso Diario</h3>
              <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>Formulario SUS - Requerimiento diario</p>
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="input-label">Fecha del requerimiento</label>
            <input 
              type="date" 
              className="input-field" 
              value={fechaDiaria}
              onChange={(e) => setFechaDiaria(e.target.value)}
            />
          </div>
          <div style={{ background: 'var(--color-surface-low)', padding: 16, borderRadius: 12, border: '1px solid var(--color-outline-variant)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Estado:</span>
              <span className="badge bg-slate-100 text-slate-600">Sin generar</span>
            </div>
            <button 
              className="btn-primario" 
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => navigate(`/pedidos/diario/${fechaDiaria}`)}
            >
              Generar Pedido Diario
            </button>
          </div>
        </div>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ background: 'var(--color-secondary-container)', color: 'var(--color-on-secondary-container)', padding: 8, borderRadius: 8 }}>
                <ShoppingCartIcon style={{ width: 24, height: 24 }} />
              </div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-on-surface)' }}>Despachos Semanales</h3>
                <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>Pedidos a proveedores con contrato</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--color-surface-dim)', padding: '4px 8px', borderRadius: 8 }}>
              <CalendarIcon style={{ width: 16, height: 16, color: 'var(--color-on-surface-variant)' }} />
              <select 
                style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                value={semanaActiva}
                onChange={(e) => setSemanaActiva(Number(e.target.value))}
              >
                <option value={1}>Semana 1</option>
                <option value={2}>Semana 2</option>
                <option value={3}>Semana 3</option>
                <option value={4}>Semana 4</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {CATEGORIAS.map((catKey) => (
              <div key={catKey} style={{ 
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                padding: '12px 16px', background: 'var(--color-surface-lowest)', 
                border: '1px solid var(--color-surface-highest)', borderRadius: 10 
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--color-on-surface)' }}>
                    {ETIQUETAS_CATEGORIA[catKey]}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-outline)' }}>
                     Estado: <span style={{ color: 'var(--color-on-surface-variant)' }}>Sin generar</span>
                  </div>
                </div>
                <button 
                  className="btn-secundario"
                  onClick={() => navigate(`/pedidos/semanal/${semanaActiva}/${catKey}`)}
                >
                  Revisar / Generar
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
