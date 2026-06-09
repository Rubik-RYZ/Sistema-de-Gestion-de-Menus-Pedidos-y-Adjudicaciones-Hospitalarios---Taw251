import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useAlimentos } from '../../hooks/useAlimentos';
import {
  usePreparacion,
  useCrearPreparacion,
  useActualizarPreparacion,
  useCategoriasPreparacion,
} from '../../hooks/usePreparaciones';
import type { PreparacionAlimento } from '../../api/preparaciones';

export default function FormularioPreparacionView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const modoEdicion = !!id;

  const [nombre, setNombre] = useState('');
  const [categoriaPrepId, setCategoriaPrepId] = useState<number | ''>('');
  const [activo, setActivo] = useState(true);
  const [ingredientes, setIngredientes] = useState<PreparacionAlimento[]>([]);
  const [errores, setErrores] = useState<Record<string, string>>({});

  const { data: preparacionData, isLoading } = usePreparacion(parseInt(id || '0'));
  const { data: categoriasPrep = [] } = useCategoriasPreparacion();
  const { data: alimentos = [] } = useAlimentos();
  const { mutateAsync: crearPreparacion, isPending: creando } = useCrearPreparacion();
  const { mutateAsync: actualizarPreparacion, isPending: actualizando } = useActualizarPreparacion();
  
  const guardando = creando || actualizando;

  useEffect(() => {
    if (modoEdicion && preparacionData) {
      setNombre(preparacionData.nombre);
      setCategoriaPrepId(preparacionData.categoriaPrepId || '');
      setActivo(preparacionData.activo);
      setIngredientes(preparacionData.ingredientes || []);
    }
  }, [modoEdicion, preparacionData]);

  function validar(): boolean {
    const e: Record<string, string> = {};
    if (!nombre.trim()) e.nombre = 'El nombre es obligatorio';
    if (!categoriaPrepId) e.categoriaPrepId = 'Debe seleccionar una categoría dietética';
    if (ingredientes.length === 0) e.ingredientes = 'Debe agregar al menos un ingrediente base';
    
    ingredientes.forEach((ing, i) => {
      if (!ing.alimentoId) e[`ing_${i}_alimento`] = 'Seleccione un alimento';
      if (ing.cantidadPorcionDefault <= 0) e[`ing_${i}_cantidad`] = 'Debe ser > 0';
    });

    setErrores(e);
    return Object.keys(e).length === 0;
  }
  
  async function handleGuardar() {
    if (!validar()) return;
    try {
      const payload = {
        nombre,
        categoriaPrepId: Number(categoriaPrepId),
        activo,
        ingredientes: ingredientes.map((ing, idx) => ({
          alimentoId: Number(ing.alimentoId),
          cantidadPorcionDefault: Number(ing.cantidadPorcionDefault) || 0,
          orden: idx + 1,   
        })),
      };

      if (modoEdicion) {
        await actualizarPreparacion({ id: parseInt(id!), data: payload });
      } else {
        await crearPreparacion(payload);
      }
      navigate('/preparaciones');
    } catch (error) {
      console.error('Error al guardar preparación:', error);
    }
  }

  const handleAddIngrediente = () => {
    setIngredientes([...ingredientes, { alimentoId: 0, cantidadPorcionDefault: 0, orden: ingredientes.length + 1 }]);
  };

  const handleUpdateIngrediente = (index: number, campo: keyof PreparacionAlimento, valor: any) => {
    const nuevos = [...ingredientes];
    nuevos[index] = { ...nuevos[index], [campo]: valor };
    setIngredientes(nuevos);
  };

  const handleRemoveIngrediente = (index: number) => {
    setIngredientes(ingredientes.filter((_, i) => i !== index));
  };

  if (modoEdicion && isLoading) return <div style={{ padding: 40, textAlign: 'center' }}>Cargando preparación...</div>;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn-ghost" onClick={() => navigate('/preparaciones')} style={{ padding: '7px 10px' }}>
          <ArrowLeftIcon style={{ width: 16, height: 16 }} />
        </button>
        <div>
          <h2 className="seccion-titulo">
            {modoEdicion ? 'Editar preparación' : 'Nueva preparación'}
          </h2>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 20, maxWidth: 800 }}>
        <div className="card">
          <h3 style={{
            fontFamily: 'var(--font-display)', fontSize: 12, fontWeight: 700,
            color: 'var(--color-primary)', marginBottom: 16, textTransform: 'uppercase'
          }}>
            Datos Básicos
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="input-label">Nombre de preparación *</label>
              <input
                className="input-field"
                style={errores.nombre ? { borderColor: 'var(--color-error)' } : {}}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="ej: Sopa de fideo"
              />
              {errores.nombre && <span style={{ fontSize: 11, color: 'var(--color-error)' }}>{errores.nombre}</span>}
            </div>
            <div className="form-group">
              <label className="input-label">Categoría dietética *</label>
              <select
                className="input-field"
                style={errores.categoriaPrepId ? { borderColor: 'var(--color-error)' } : {}}
                value={categoriaPrepId}
                onChange={(e) => setCategoriaPrepId(parseInt(e.target.value))}
              >
                <option value="">Seleccione una categoría...</option>
                {categoriasPrep.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                ))}
              </select>
              {errores.categoriaPrepId && <span style={{ fontSize: 11, color: 'var(--color-error)' }}>{errores.categoriaPrepId}</span>}
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <label className="toggle-label">
              <div className="toggle-switch">
                <input
                  type="checkbox"
                  checked={activo}
                  onChange={(e) => setActivo(e.target.checked)}
                />
                <span className="toggle-slider" />
              </div>
              Activa (disponible para agregar a menús)
            </label>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{
              fontFamily: 'var(--font-display)', fontSize: 12, fontWeight: 700,
              color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0
            }}>
              Ingredientes Base (Por Ración)
            </h3>
            <button className="btn-secundario" onClick={handleAddIngrediente} style={{ padding: '4px 10px', fontSize: 12 }}>
              <PlusIcon style={{ width: 14, height: 14 }} /> Agregar ingrediente
            </button>
          </div>
          
          {errores.ingredientes && <div style={{ color: 'var(--color-error)', fontSize: 12, marginBottom: 10 }}>{errores.ingredientes}</div>}

          {ingredientes.length === 0 ? (
            <div className="estado-vacio" style={{ padding: 20 }}>
              <p>No se han agregado ingredientes.</p>
            </div>
          ) : (
            <table className="tabla-datos" style={{ marginTop: 10 }}>
              <thead>
                <tr>
                  <th>Alimento del Catálogo</th>
                  <th>Cant. por Ración</th>
                  <th>U. Medida (Automático)</th>
                  <th style={{ width: 50 }}></th>
                </tr>
              </thead>
              <tbody>
                {ingredientes.map((ing, i) => {
                  const alimentoSeleccionado = alimentos.find(a => a.id === ing.alimentoId);
                  const racionUm = alimentoSeleccionado?.alimentosUm?.find(u => u.tipoUso === 'RACION');
                  const unidadAbrev = racionUm?.unidadMedida?.simbolo || '—';

                  return (
                    <tr key={i}>
                      <td>
                        <select
                          className="input-field"
                          style={errores[`ing_${i}_alimento`] ? { borderColor: 'var(--color-error)' } : {}}
                          value={ing.alimentoId || ''}
                          onChange={(e) => handleUpdateIngrediente(i, 'alimentoId', parseInt(e.target.value))}
                        >
                          <option value="">Seleccione alimento...</option>
                          {alimentos.filter(a => a.activo).map(a => (
                            <option key={a.id} value={a.id}>{a.nombre}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="number" step="0.1" min="0.1"
                          className="input-field"
                          style={errores[`ing_${i}_cantidad`] ? { borderColor: 'var(--color-error)' } : {}}
                          value={ing.cantidadPorcionDefault || ''}
                          onChange={(e) => handleUpdateIngrediente(i, 'cantidadPorcionDefault', parseFloat(e.target.value) || 0)}
                        />
                      </td>
                      <td style={{ color: 'var(--color-on-surface-variant)' }}>
                        {ing.alimentoId ? unidadAbrev : '—'}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          className="btn-danger"
                          style={{ padding: '6px' }}
                          onClick={() => handleRemoveIngrediente(i)}
                          title="Eliminar ingrediente"
                        >
                          <TrashIcon style={{ width: 15, height: 15 }} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(189,203,181,0.2)' }}>
        <button className="btn-secundario" onClick={() => navigate('/preparaciones')}>Cancelar</button>
        <button className="btn-primario" onClick={handleGuardar} disabled={guardando}>
          {guardando ? 'Guardando...' : (modoEdicion ? 'Guardar cambios' : 'Crear preparación')}
        </button>
      </div>
    </div>
  );
}
