import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilSquareIcon,
  NoSymbolIcon,
  CheckCircleIcon,
  FunnelIcon,
  ArrowUpIcon,
  ArrowDownIcon,
} from '@heroicons/react/24/outline';
import type { Alimento } from '../../types';
import { formatearBs } from '../../utils/formato';
import { useAlimentos, useActualizarAlimento, useCategoriasAlimento, useUnidadesMedida } from '../../hooks/useAlimentos';
const ESTILO_BADGE_CATEGORIA = {
  background: 'var(--color-surface-highest)',
  color: 'var(--color-on-surface-variant)',
  fontWeight: 600,
} as const;
export default function ListaAlimentosView() {
  const [busqueda,setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('TODAS');
  const [mostrarInactivos,setMostrarInactivos] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState<number | null>(null);
  const { data: alimentos = [], isLoading, isError } = useAlimentos();
  const { mutate: actualizarAlimento } = useActualizarAlimento();

  const { data: categoriasAlimento = [] } = useCategoriasAlimento();
  const { data: unidadesMedida = [] } = useUnidadesMedida();

  const mapaUnidades = useMemo(() => {
    return Object.fromEntries(unidadesMedida.map((u) => [u.id, u.abreviatura]));
  }, [unidadesMedida]);

  const alimentosFiltrados = useMemo(() => {
    return alimentos.filter((a) => {
      const activo = a.activo;
      if (!mostrarInactivos && !activo) return false;
      if (filtroCategoria !== 'TODAS' && a.categoriaId !== parseInt(filtroCategoria)) return false;
      if (busqueda && !a.nombre.toLowerCase().includes(busqueda.toLowerCase()) &&
          !a.codigo.toLowerCase().includes(busqueda.toLowerCase())) return false;
      return true;
    });
  }, [busqueda, filtroCategoria, mostrarInactivos, alimentos]);

  const toggleActivo = (id: number, currentActivo: boolean) => {
    actualizarAlimento({ id, data: { activo: !currentActivo } });
    setConfirmDeactivate(null);
  };

  if (isLoading) return <div style={{ padding: 40, textAlign: 'center' }}>Cargando alimentos...</div>;
  if (isError) return <div style={{ padding: 40, textAlign: 'center', color: 'red' }}>Error cargando alimentos</div>;
  return (
    <div>
      <div className="seccion-header">
        <div>
          <h2 className="seccion-titulo">Catálogo de Alimentos</h2>
          <p className="seccion-subtitulo">
            {alimentosFiltrados.length} alimento{alimentosFiltrados.length !== 1 ? 's' : ''} encontrados
          </p>
        </div>
        <Link to="/catalogo/nuevo" className="btn-primario">
          <PlusIcon />
          Nuevo alimento
        </Link>
      </div>
      
      <div className="card" style={{ padding: '14px 20px', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          
          <div className="barra-busqueda" style={{ flex: '1', minWidth: 200 }}>
            <MagnifyingGlassIcon />
            <input
              type="text"
              placeholder="Buscar por nombre o código..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <FunnelIcon style={{ width: 15, height: 15, color: 'var(--color-outline)' }} />
            <select
              className="input-field"
              style={{ width: 'auto', paddingTop: 7, paddingBottom: 7 }}
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
            >
              <option value="TODAS">Todas las categorías</option>
              {categoriasAlimento.map((cat) => (
                <option key={cat.id} value={String(cat.id)}>
                  {cat.nombre}
                </option>
              ))}
            </select>
          </div>
          
          <label className="toggle-label">
            <div className="toggle-switch">
              <input
                type="checkbox"
                checked={mostrarInactivos}
                onChange={(e) => setMostrarInactivos(e.target.checked)}
              />
              <span className="toggle-slider" />
            </div>
            Mostrar inactivos
          </label>
        </div>
      </div>
      
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {alimentosFiltrados.length === 0 ? (
          <div className="estado-vacio">
            <MagnifyingGlassIcon />
            <p>No se encontraron alimentos con los filtros aplicados.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="tabla-datos">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>U. Ración</th>
                  <th>U. Día</th>
                  <th>U. Compra</th>
                  <th>Categoría</th>
                  <th style={{ textAlign: 'right' }}>Precio ref.</th>
                  <th style={{ textAlign: 'center' }}>Estado</th>
                  <th style={{ textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {alimentosFiltrados.map((alimento) => {
                  const activo = alimento.activo;
                  const catId  = alimento.categoriaId;
                  const catObj = categoriasAlimento.find((c) => c.id === catId);
                  
                  const racionUm = alimento.alimentosUm?.find(u => u.tipoUso === 'RACION');
                  const diaUm = alimento.alimentosUm?.find(u => u.tipoUso === 'DIA');
                  const compraUm = alimento.alimentosUm?.find(u => u.tipoUso === 'COMPRA');
                  return (
                    <tr
                      key={alimento.id}
                      className={!activo ? 'fila-inactiva' : ''}
                    >
                      <td>
                        <code style={{
                          fontSize: 11, background: 'var(--color-surface-container)',
                          padding: '2px 6px', borderRadius: 4,
                          fontFamily: 'monospace', color: 'var(--color-primary)'
                        }}>
                          {alimento.codigo}
                        </code>
                      </td>
                      <td style={{ fontWeight: 500 }}>{alimento.nombre}</td>
                      <td style={{ color: 'var(--color-on-surface-variant)', fontSize: 12.5 }}>
                        {racionUm ? mapaUnidades[racionUm.umId] : '—'}
                      </td>
                      <td style={{ color: 'var(--color-on-surface-variant)', fontSize: 12.5 }}>
                        {diaUm ? mapaUnidades[diaUm.umId] : '—'}
                      </td>
                      <td style={{ color: 'var(--color-on-surface-variant)', fontSize: 12.5 }}>
                        {compraUm ? mapaUnidades[compraUm.umId] : '—'}
                      </td>
                      <td>
                        <span className="badge" style={ESTILO_BADGE_CATEGORIA}>
                          {catObj?.nombre || 'Desconocida'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', padding: '6px 12px' }}>
                        <span style={{
                          display: 'inline-block',
                          background: 'var(--color-secondary-container)',
                          color: 'var(--color-secondary)',
                          fontWeight: 700,
                          fontSize: 12.5,
                          padding: '3px 10px',
                          borderRadius: 8,
                          letterSpacing: '0.01em',
                        }}>
                          {alimento.costoVigenteBs != null && alimento.costoVigenteBs > 0
                            ? formatearBs(alimento.costoVigenteBs)
                            : <span style={{ opacity: 0.5, fontWeight: 400 }}>—</span>
                          }
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={activo ? 'badge badge-activo' : 'badge badge-vencido'}>
                          {activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>
                        <div className="col-acciones" style={{ justifyContent: 'center' }}>
                          <Link
                            to={`/catalogo/${alimento.id}/editar`}
                            className="btn-ghost"
                            style={{ padding: '5px 8px' }}
                            title="Editar"
                          >
                            <PencilSquareIcon style={{ width: 15, height: 15 }} />
                            <span>Editar</span>
                          </Link>
                          
                          {confirmDeactivate === alimento.id ? (
                            <div style={{
                              display: 'flex', alignItems: 'center', gap: 4,
                              background: 'var(--color-surface-container)',
                              borderRadius: 8, padding: '4px 8px',
                              fontSize: 12
                            }}>
                              <span style={{ color: 'var(--color-on-surface-variant)', marginRight: 2 }}>
                                ¿{activo ? 'Desactivar' : 'Activar'}?
                              </span>
                                <button
                                  onClick={() => toggleActivo(alimento.id, activo)}
                                  style={{
                                    background: activo ? 'var(--color-error)' : 'var(--color-primary)',
                                    color: 'white', border: 'none', borderRadius: 6,
                                    padding: '3px 8px', fontSize: 11, cursor: 'pointer', fontWeight: 600
                                  }}
                                >
                                  Sí
                                </button>
                              <button
                                onClick={() => setConfirmDeactivate(null)}
                                style={{
                                  background: 'transparent', border: 'none',
                                  fontSize: 11, cursor: 'pointer',
                                  color: 'var(--color-on-surface-variant)'
                                }}
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              className={activo ? 'btn-danger' : 'btn-ghost'}
                              style={{ padding: '5px 8px' }}
                              onClick={() => setConfirmDeactivate(alimento.id)}
                              title={activo ? 'Desactivar' : 'Activar'}
                            >
                              {activo
                                ? <><NoSymbolIcon style={{ width: 15, height: 15 }} /><span>Desactivar</span></>
                                : <><CheckCircleIcon style={{ width: 15, height: 15 }} /><span>Activar</span></>
                              }
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 20px',
          borderTop: '1px solid rgba(189,203,181,0.15)',
          fontSize: 12.5, color: 'var(--color-on-surface-variant)'
        }}>
          <span>
            Mostrando <strong>{alimentosFiltrados.length}</strong> de{' '}
            <strong>{alimentos.length}</strong> alimentos
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button className="btn-ghost" style={{ padding: '4px 10px' }}>
              <ArrowUpIcon style={{ width: 13, height: 13 }} /> Anterior
            </button>
            <button className="btn-ghost" style={{ padding: '4px 10px' }}>
              Siguiente <ArrowDownIcon style={{ width: 13, height: 13 }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
