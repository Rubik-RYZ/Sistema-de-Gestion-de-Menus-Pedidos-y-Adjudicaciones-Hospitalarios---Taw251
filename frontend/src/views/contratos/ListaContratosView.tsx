import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  DocumentTextIcon, 
  PlusIcon,
  FunnelIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import contratosData from '../../data/contratos.json';

export default function ListaContratosView() {
  const navigate = useNavigate();
  const [filtroCategoria, setFiltroCategoria] = useState<string>('TODOS');
  const [busqueda, setBusqueda] = useState('');

  interface ContratoData {
    id: number;
    idCategoriaProveedor: number;
    nombreProveedor: string;
    fechaInicio: string;
    fechaFin: string;
    estado: 'ACTIVO' | 'VENCIDO' | 'CERRADO';
    activo: boolean;
    alimentos?: {
      cantidadAdjudicada: number;
      precioUnitario: number;
      saldoDisponible: number;
    }[];
  }

  const mapCategorias: Record<number, string> = {
    1: 'CARNES Y PESCADOS',
    2: 'FRESCOS Y PAN',
    3: 'VÍVERES SECOS',
    4: 'LÁCTEOS Y DERIVADOS',
    5: 'PANADERÍA'
  };

  const contratos: (ContratoData & { montoTotalAdjudicado: number; montoEjecutado: number; categoriaNombre: string })[] = 
    contratosData.map((c: any) => {
      const totalAdjudicado = c.alimentos?.reduce((acc: number, a: any) => acc + a.cantidadAdjudicada * a.precioUnitario, 0) || 0;
      const ejecutado = c.alimentos?.reduce((acc: number, a: any) => acc + (a.cantidadAdjudicada - a.saldoDisponible) * a.precioUnitario, 0) || 0;
      return {
        ...c,
        montoTotalAdjudicado: totalAdjudicado,
        montoEjecutado: ejecutado,
        categoriaNombre: mapCategorias[c.idCategoriaProveedor] || 'OTRO'
      };
    });

  const contratosFiltrados = contratos.filter(c => {
    if (filtroCategoria !== 'TODOS' && c.categoriaNombre !== filtroCategoria) return false;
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
              placeholder="Buscar por RUT, Nombre o Licitación..." 
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
            <FunnelIcon style={{ width: 16, height: 16, color: 'var(--color-outline)' }} />
            <select 
              className="input-field" 
              style={{ width: 180, padding: '7px 12px' }}
              value={filtroCategoria}
              onChange={e => setFiltroCategoria(e.target.value)}
            >
              <option value="TODOS">Todas las Categorías</option>
              <option value="CARNES Y PESCADOS">Carnes y Pescados</option>
              <option value="FRESCOS Y PAN">Frescos/Pan</option>
              <option value="VÍVERES SECOS">Víveres Secos</option>
              <option value="LÁCTEOS Y DERIVADOS">Lácteos</option>
            </select>
          </div>
        </div>
        <table className="tabla-datos">
          <thead>
            <tr>
              <th style={{ width: 140 }}>ID Contrato</th>
              <th style={{ width: 120 }}>Categoría</th>
              <th style={{ width: 220 }}>Proveedor</th>
              <th style={{ width: 160, textAlign: 'right' }}>Presupuesto / Saldo</th>
              <th style={{ width: 120, textAlign: 'center' }}>Vigencia</th>
              <th style={{ width: 100, textAlign: 'center' }}>Estado</th>
              <th style={{ width: 80 }}></th>
            </tr>
          </thead>
          <tbody>
            {contratosFiltrados.map((contrato) => {
              const porcentaje = Math.min((contrato.montoEjecutado / contrato.montoTotalAdjudicado) * 100, 100);
              const colorProgeso = porcentaje > 85 ? 'var(--color-error)' : 'var(--color-primary)';
              return (
                <tr key={contrato.id} className={contrato.estado === 'VENCIDO' ? 'fila-inactiva' : ''}>
                  <td style={{ fontWeight: 600 }}>CTR-{String(contrato.id).padStart(4, '0')}</td>
                  <td style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-on-surface-variant)' }}>
                    {contrato.categoriaNombre}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{contrato.nombreProveedor}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-outline)' }}>Contrato #{contrato.id}</div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 600 }}>${contrato.montoTotalAdjudicado.toLocaleString('es-CL')}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, justifyContent: 'flex-end' }}>
                      <div style={{ width: 80, height: 6, background: 'var(--color-surface-high)', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ width: `${porcentaje}%`, height: '100%', background: colorProgeso }} />
                      </div>
                      <span style={{ fontSize: 10, color: 'var(--color-on-surface-variant)', width: 28, textAlign: 'right' }}>
                        {porcentaje.toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <td style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
                    {contrato.fechaFin.split('-').reverse().join('/')}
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
            })}
            {contratosFiltrados.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--color-on-surface-variant)' }}>
                  No se encontraron contratos para estos filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
