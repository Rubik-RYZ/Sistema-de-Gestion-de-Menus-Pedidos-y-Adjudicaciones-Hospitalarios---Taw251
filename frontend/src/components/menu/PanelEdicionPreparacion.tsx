import { useState, useMemo, useEffect } from 'react';
import { XMarkIcon, TrashIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import type { ElementoMenu, Alimento, ElementoMenuAlimento, CategoriaPreparacion } from '../../types';
import { usePreparaciones } from '../../hooks/usePreparaciones';

interface Props {
  abierto: boolean;
  elemento?: ElementoMenu;
  alimentos: Alimento[];
  categoriasPrep: CategoriaPreparacion[];
  onCerrar: () => void;
  onGuardar: (data: Partial<ElementoMenu>) => void;
}

export default function PanelEdicionPreparacion({
  abierto,
  elemento,
  alimentos,
  categoriasPrep,
  onCerrar,
  onGuardar
}: Props) {
  const { data: preparaciones = [] } = usePreparaciones();

  const [nombre, setNombre] = useState(elemento?.nombrePreparacion || '');
  const [nComensales, setNComensales] = useState<number | ''>(elemento?.comensales || '');
  const [idCategoriaPrep, setIdCategoriaPrep] = useState<number | ''>(elemento?.categoriaPrepId || '');
  const [preparacionId, setPreparacionId] = useState<number | null>(elemento?.preparacionId || null);
  const [ingredientesForm, setIngredientesForm] = useState<Partial<ElementoMenuAlimento>[]>(
    elemento?.ingredientes || []
  );
  
  const [busqueda, setBusqueda] = useState('');
  const [busquedaPrep, setBusquedaPrep] = useState('');

  useEffect(() => {
    if (abierto) {
      setNombre(elemento?.nombrePreparacion || '');
      setNComensales(elemento?.comensales || '');
      setIdCategoriaPrep(elemento?.categoriaPrepId || '');
      setPreparacionId(elemento?.preparacionId || null);
      setIngredientesForm(elemento?.ingredientes || []);
      setBusqueda('');
      setBusquedaPrep('');
    }
  }, [abierto, elemento]);

  const alimentosFiltrados = useMemo(() => {
    if (!busqueda) return [];
    return alimentos.filter(a => 
      a.nombre.toLowerCase().includes(busqueda.toLowerCase()) || 
      a.codigo.toLowerCase().includes(busqueda.toLowerCase())
    ).slice(0, 10);
  }, [busqueda, alimentos]);

  const preparacionesFiltradas = useMemo(() => {
    if (!busquedaPrep) return [];
    return preparaciones.filter(p =>
      p.nombre.toLowerCase().includes(busquedaPrep.toLowerCase())
    ).slice(0, 5);
  }, [busquedaPrep, preparaciones]);

  const handleAgregarIngrediente = (alimento: Alimento) => {
    setIngredientesForm([
      ...ingredientesForm,
      { alimentoId: alimento.id, cantidadPorcion: 0 }
    ]);
    setBusqueda('');
  };

  const handleSeleccionarPreparacion = (prep: any) => {
    setNombre(prep.nombre);
    setPreparacionId(prep.id);
    setIdCategoriaPrep(prep.categoriaPrepId || '');
    
    // Mapear los ingredientes de la preparación base al menú de alimentos
    const nuevosIngredientes = prep.ingredientes?.map((ing: any) => ({
      alimentoId: ing.alimentoId,
      cantidadPorcion: Number(ing.cantidadPorcionDefault) || 0
    })) || [];
    
    setIngredientesForm(nuevosIngredientes);
    setBusquedaPrep('');
  };

  const handleQuitarIngrediente = (idx: number) => {
    const nuevos = [...ingredientesForm];
    nuevos.splice(idx, 1);
    setIngredientesForm(nuevos);
  };

  const handleCantidadChange = (idx: number, cantidad: number) => {
    const nuevos = [...ingredientesForm];
    nuevos[idx].cantidadPorcion = cantidad;
    setIngredientesForm(nuevos);
  };

  if (!abierto) return null;

  return (
    <>
      <div className="overlay" onClick={onCerrar} style={{ zIndex: 40 }} />
      <div className="panel-lateral abierto" style={{ zIndex: 50 }}>
        <div className="panel-lateral-header">
          <h3 className="seccion-titulo" style={{ fontSize: 18 }}>
            {elemento ? 'Editar Preparación' : 'Nueva Preparación'}
          </h3>
          <button className="btn-ghost" onClick={onCerrar} style={{ padding: 6 }}>
            <XMarkIcon style={{ width: 20, height: 20 }} />
          </button>
        </div>
        <div className="panel-lateral-body">
          {/* Autocomplete de Preparación Base */}
          <div className="form-group" style={{ marginBottom: 16, position: 'relative' }}>
            <label className="input-label">Cargar de Preparaciones base (opcional)</label>
            <div className="barra-busqueda">
              <MagnifyingGlassIcon style={{ width: 16, height: 16, marginLeft: 8 }} />
              <input 
                placeholder="Buscar preparación existente para autocompletar..." 
                value={busquedaPrep}
                onChange={e => setBusquedaPrep(e.target.value)}
              />
            </div>
            {busquedaPrep && preparacionesFiltradas.length > 0 && (
              <div style={{ 
                position: 'absolute', top: '100%', left: 0, right: 0, 
                background: 'var(--color-surface-lowest)', 
                boxShadow: 'var(--shadow-botanical)', 
                borderRadius: 10, marginTop: 4, zIndex: 10,
                maxHeight: 200, overflowY: 'auto', border: '1px solid var(--color-surface-highest)'
              }}>
                {preparacionesFiltradas.map(p => (
                   <div 
                     key={p.id} 
                     style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-surface-highest)', cursor: 'pointer', fontSize: 13 }}
                     onClick={() => handleSeleccionarPreparacion(p)}
                     onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-surface-low)') }
                     onMouseLeave={e => (e.currentTarget.style.background = 'transparent') }
                   >
                     <strong style={{ color: 'var(--color-on-surface)' }}>{p.nombre}</strong>
                     {p.categoria?.nombre && <span style={{ color: 'var(--color-outline)', marginLeft: 8 }}>({p.categoria.nombre})</span>}
                   </div>
                ))}
              </div>
            )}
            {busquedaPrep && preparacionesFiltradas.length === 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--color-surface-lowest)', padding: 12, borderRadius: 10, marginTop: 4, boxShadow: 'var(--shadow-botanical)', color: 'var(--color-outline)', fontSize: 13, border: '1px solid var(--color-surface-highest)', zIndex: 10 }}>
                No se encontraron preparaciones base.
              </div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="input-label">Nombre de la preparación *</label>
            <input 
              className="input-field" 
              placeholder="Ej: Sopa de fideos con pollo" 
              value={nombre}
              onChange={e => {
                setNombre(e.target.value);
                // Si el usuario edita el nombre manualmente, desvinculamos la preparación base
                if (preparacionId) setPreparacionId(null);
              }}
            />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 16 }}>
            <div className="form-group" style={{ marginBottom: 24 }}>
              <label className="input-label">Categoría</label>
              <select 
                className="input-field" 
                value={idCategoriaPrep}
                onChange={e => setIdCategoriaPrep(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">Seleccione...</option>
                {categoriasPrep.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 24 }}>
              <label className="input-label">Comensales</label>
              <input 
                type="number"
                className="input-field" 
                placeholder="Global"
                value={nComensales}
                onChange={e => setNComensales(e.target.value ? Number(e.target.value) : '')}
                title="Dejar en blanco o en 0 para usar el global del menú"
              />
            </div>
          </div>
          
          <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 12 }}>Ingredientes</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
            {ingredientesForm.length === 0 && (
               <div style={{ padding: 12, textAlign: 'center', background: 'var(--color-surface-container)', borderRadius: 8, color: 'var(--color-on-surface-variant)', fontSize: 13 }}>
                 Aún no se han agregado ingredientes.
               </div>
            )}
            {ingredientesForm.map((ing, i) => {
               const alimInfo = alimentos.find(a => a.id === ing.alimentoId);
               const umRacion = alimInfo?.alimentosUm?.find(u => u.tipoUso === 'RACION');
               const simboloRacion = umRacion?.unidadMedida?.simbolo || 'u';
               
               return (
                 <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'var(--color-surface-low)', padding: '10px 12px', borderRadius: 10 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-on-surface)' }}>{alimInfo?.nombre || 'Buscando...'}</div>
                      <code style={{ fontSize: 10, color: 'var(--color-primary)', background: 'var(--color-surface-highest)', padding: '2px 4px', borderRadius: 4 }}>
                        Categoría: {alimInfo?.categoria?.nombre || 'N/A'}
                      </code>
                    </div>
                    <div style={{ width: 80 }}>
                      <input 
                        type="number" 
                        min="0"
                        step="0.1"
                        className="input-field" 
                        style={{ padding: '6px', textAlign: 'center', fontSize: 13 }} 
                        value={
                          ing.cantidadPorcion !== undefined && ing.cantidadPorcion !== null
                            ? (ing.cantidadPorcion % 1 === 0
                                ? ing.cantidadPorcion.toString()
                                : ing.cantidadPorcion.toFixed(2).replace(/\.?0+$/, ''))
                            : ''
                        }
                        onChange={e => handleCantidadChange(i, Number(e.target.value))}
                        placeholder="Cant."
                      />
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', width: 45, fontWeight: 500 }}>
                      {simboloRacion}
                    </div>
                    <button className="btn-ghost" style={{ padding: 6 }} onClick={() => handleQuitarIngrediente(i)}>
                      <TrashIcon style={{ width: 16, color: 'var(--color-error)' }}/>
                    </button>
                 </div>
               )
            })}
          </div>
          <div style={{ position: 'relative' }}>
            <div className="barra-busqueda">
              <MagnifyingGlassIcon />
              <input 
                placeholder="Buscar ingrediente en el catálogo..." 
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
              />
            </div>
            {busqueda && alimentosFiltrados.length > 0 && (
              <div style={{ 
                position: 'absolute', top: '100%', left: 0, right: 0, 
                background: 'var(--color-surface-lowest)', 
                boxShadow: 'var(--shadow-botanical)', 
                borderRadius: 10, marginTop: 4, zIndex: 10,
                maxHeight: 200, overflowY: 'auto', border: '1px solid var(--color-surface-highest)'
              }}>
                {alimentosFiltrados.map(a => (
                   <div 
                     key={a.id} 
                     style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-surface-highest)', cursor: 'pointer', fontSize: 13 }}
                     onClick={() => handleAgregarIngrediente(a)}
                     onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-surface-low)') }
                     onMouseLeave={e => (e.currentTarget.style.background = 'transparent') }
                   >
                     <strong style={{ color: 'var(--color-on-surface)' }}>{a.nombre}</strong> <span style={{ color: 'var(--color-outline)' }}>— {a.codigo}</span>
                   </div>
                ))}
              </div>
            )}
            {busqueda && alimentosFiltrados.length === 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--color-surface-lowest)', padding: 12, borderRadius: 10, marginTop: 4, boxShadow: 'var(--shadow-botanical)', color: 'var(--color-outline)', fontSize: 13, border: '1px solid var(--color-surface-highest)' }}>
                No se encontraron alimentos.
              </div>
            )}
          </div>
        </div>
        <div className="panel-lateral-footer">
          <button className="btn-secundario" onClick={onCerrar}>Cancelar</button>
          <button className="btn-primario" onClick={() => {
            onGuardar({ 
              nombrePreparacion: nombre, 
              preparacionId: preparacionId,
              categoriaPrepId: idCategoriaPrep === '' ? null : idCategoriaPrep, 
              comensales: nComensales === '' ? 0 : nComensales, 
              ingredientes: ingredientesForm as ElementoMenuAlimento[] 
            });
            onCerrar();
          }}>
            Guardar
          </button>
        </div>
      </div>
    </>
  );
}
