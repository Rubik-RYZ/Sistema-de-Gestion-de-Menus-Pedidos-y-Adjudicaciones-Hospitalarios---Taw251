import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  DocumentTextIcon, 
  PlusIcon,
  FunnelIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { useContratos } from '../../hooks/useContratos';
import { formatearFecha } from '../../utils/formato';

export default function ListaContratosView() {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  
  const { data: contratos = [], isLoading } = useContratos();

  const contratosProcesados = contratos.map(c => {
    const totalAdjudicado = c.items?.reduce((acc, item) => acc + Number(item.cantidadAdjudicada), 0) || 0;
    const saldoRestante = c.items?.reduce((acc, item) => acc + Number(item.saldoArrastre), 0) || 0;
    const porcentajeConsumido = totalAdjudicado > 0 ? ((totalAdjudicado - saldoRestante) / totalAdjudicado) * 100 : 0;

    return {
      ...c,
      totalAdjudicado,
      saldoRestante,
      porcentajeConsumido,
      tipoNombre: c.tipoContrato?.nombre || 'Desconocido',
      estado: new Date(c.fechaFin) < new Date() ? 'VENCIDO' : 'ACTIVO'
    };
  });

  const contratosFiltrados = contratosProcesados.filter(c => {
    if (busqueda && !c.nombreProveedor.toLowerCase().includes(busqueda.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <div className="seccion-header">
        <div>
          <h2 className="seccion-titulo">Contratos</h2>
          <p className="seccion-subtitulo">Gestión de saldo de contratos y progreso de adjudicaciones</p>
        </div>
        <button 
          className="btn-primario"
          onClick={() => navigate('/contratos/nuevo')}
        >
          <PlusIcon style={{ width: 16, height: 16 }} />
          Alta de Contrato
        </button>
      </div>
      
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 12, padding: '16px 20px', borderBottom: '1px solid var(--color-surface-high)' }}>
          <div className="barra-busqueda" style={{ width: 300 }}>
            <MagnifyingGlassIcon />
            <input 
              type="text" 
              placeholder="Buscar por Proveedor..." 
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
          </div>
        </div>
        <table className="tabla-datos">
          <thead>
            <tr>
              <th style={{ width: 140 }}>ID Contrato</th>
              <th style={{ width: 120 }}>Tipo</th>
              <th style={{ width: 220 }}>Proveedor</th>
              <th style={{ width: 160, textAlign: 'right' }}>Saldo Restante</th>
              <th style={{ width: 120, textAlign: 'center' }}>Vigencia</th>
              <th style={{ width: 100, textAlign: 'center' }}>Estado</th>
              <th style={{ width: 80 }}></th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40 }}>Cargando contratos...</td></tr>
            ) : contratosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--color-on-surface-variant)' }}>
                  No se encontraron contratos para estos filtros.
                </td>
              </tr>
            ) : (
              contratosFiltrados.map((contrato) => {
                const porcentaje = contrato.montoTotalAdjudicado > 0 ? Math.min((contrato.montoEjecutado / contrato.montoTotalAdjudicado) * 100, 100) : 0;
                const colorProgeso = porcentaje > 85 ? 'var(--color-error)' : 'var(--color-primary)';
                return (
                  <tr key={contrato.id} className={contrato.estado === 'VENCIDO' ? 'fila-inactiva' : ''}>
                    <td style={{ fontWeight: 600 }}>CTR-{String(contrato.id).padStart(4, '0')}</td>
                    <td style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-on-surface-variant)' }}>
                      {contrato.tipoNombre}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{contrato.nombreProveedor}</div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 600 }}>{contrato.saldoRestante.toLocaleString('es-BO')}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, justifyContent: 'flex-end' }}>
                        <div style={{ width: 80, height: 6, background: 'var(--color-surface-high)', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ width: `${contrato.porcentajeConsumido}%`, height: '100%', background: colorProgeso }} />
                        </div>
                        <span style={{ fontSize: 10, color: 'var(--color-on-surface-variant)', width: 28, textAlign: 'right' }}>
                          {contrato.porcentajeConsumido.toFixed(0)}%
                        </span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
                      {formatearFecha(contrato.fechaInicio)} - {formatearFecha(contrato.fechaFin)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge badge-${contrato.estado.toLowerCase()}`}>
                        {contrato.estado}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="btn-ghost" 
                        onClick={() => navigate(`/contratos/${contrato.id}`)}
                        title="Ver detalle de contrato"
                      >
                        <DocumentTextIcon style={{ width: 18, height: 18 }} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
