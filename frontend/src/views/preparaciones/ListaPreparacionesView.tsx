import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilSquareIcon,
  NoSymbolIcon,
  CheckCircleIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';
import { usePreparaciones, useActualizarPreparacion, useCategoriasPreparacion } from '../../hooks/usePreparaciones';

const ESTILO_BADGE_CATEGORIA = {
  background: 'var(--color-surface-highest)',
  color: 'var(--color-on-surface-variant)',
  fontWeight: 600,
} as const;

export default function ListaPreparacionesView() {
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('TODAS');
  const [mostrarInactivas, setMostrarInactivas] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState<number | null>(null);

  const { data: preparaciones = [], isLoading, isError } = usePreparaciones();
  const { mutate: actualizarPreparacion } = useActualizarPreparacion();
  const { data: categoriasPrep = [] } = useCategoriasPreparacion();

  const preparacionesFiltradas = useMemo(() => {
    return preparaciones.filter((p) => {
      if (!mostrarInactivas && !p.activo) return false;
      if (filtroCategoria !== 'TODAS' && p.categoriaPrepId !== parseInt(filtroCategoria)) return false;
      if (busqueda && !p.nombre.toLowerCase().includes(busqueda.toLowerCase())) return false;
      return true;
    });
  }, [busqueda, filtroCategoria, mostrarInactivas, preparaciones]);

  const toggleActivo = (id: number, currentActivo: boolean) => {
    actualizarPreparacion({ id, data: { activo: !currentActivo } });
    setConfirmDeactivate(null);
  };

  if (isLoading) return <div style={{ padding: 40, textAlign: 'center' }}>Cargando preparaciones...</div>;
  if (isError) return <div style={{ padding: 40, textAlign: 'center', color: 'red' }}>Error cargando recetario</div>;

  return (
    <div>
      <div className="seccion-header">
        <div>
          <h2 className="seccion-titulo">Recetario / Preparaciones</h2>
          <p className="seccion-subtitulo">
            {preparacionesFiltradas.length} preparación{preparacionesFiltradas.length !== 1 ? 'es' : ''} encontrada{preparacionesFiltradas.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link to="/preparaciones/nueva" className="btn-primario">
          <PlusIcon />
          Nueva preparación
        </Link>
      </div>

      <div className="card" style={{ padding: '14px 20px', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div className="barra-busqueda" style={{ flex: '1', minWidth: 200 }}>
            <MagnifyingGlassIcon />
            <input
              type="text"
              placeholder="Buscar preparación por nombre..."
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
              {categoriasPrep.map((cat) => (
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
                checked={mostrarInactivas}
                onChange={(e) => setMostrarInactivas(e.target.checked)}
              />
              <span className="toggle-slider" />
            </div>
            Mostrar inactivas
          </label>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {preparacionesFiltradas.length === 0 ? (
          <div className="estado-vacio">
            <MagnifyingGlassIcon />
            <p>No se encontraron preparaciones con los filtros aplicados.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="tabla-datos">
              <thead>
                <tr>
                  <th>Nº</th>
                  <th>Nombre de Preparación</th>
                  <th>Categoría Dietética</th>
                  <th>Ingredientes Base</th>
                  <th style={{ textAlign: 'center' }}>Estado</th>
                  <th style={{ textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {preparacionesFiltradas.map((prep, index) => {
                  const activo = prep.activo;
                  return (
                    <tr key={prep.id} className={!activo ? 'fila-inactiva' : ''}>
                      <td style={{ color: 'var(--color-on-surface-variant)' }}>{index + 1}</td>
                      <td style={{ fontWeight: 500 }}>{prep.nombre}</td>
                      <td>
                        <span className="badge" style={ESTILO_BADGE_CATEGORIA}>
                          {prep.categoria?.nombre || 'General'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--color-on-surface-variant)', fontSize: 13 }}>
                        {prep.ingredientes?.length || 0} ingredientes
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={activo ? 'badge badge-activo' : 'badge badge-vencido'}>
                          {activo ? 'Activa' : 'Inactiva'}
                        </span>
                      </td>
                      <td>
                        <div className="col-acciones" style={{ justifyContent: 'center' }}>
                          <Link
                            to={`/preparaciones/${prep.id}/editar`}
                            className="btn-ghost"
                            style={{ padding: '5px 8px' }}
                            title="Editar"
                          >
                            <PencilSquareIcon style={{ width: 15, height: 15 }} />
                            <span>Editar</span>
                          </Link>

                          {confirmDeactivate === prep.id ? (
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
                                onClick={() => toggleActivo(prep.id, activo)}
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
                              onClick={() => setConfirmDeactivate(prep.id)}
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
      </div>
    </div>
  );
}
