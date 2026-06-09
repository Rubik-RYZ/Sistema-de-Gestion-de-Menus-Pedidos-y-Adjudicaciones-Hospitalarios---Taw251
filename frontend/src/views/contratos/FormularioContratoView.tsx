import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTiposContrato, useCrearContrato } from '../../hooks/useContratos';
import { useAlimentos } from '../../hooks/useAlimentos';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import type { Alimento } from '../../types';
import { formatearNumero } from '../../utils/formato';

interface ItemForm {
  alimentoId: number;
  nombre: string;
  cantidadAdjudicada: number;
  precioUnitarioBs: number;

  
}

export default function FormularioContratoView() {
  const navigate = useNavigate();
  const { data: tipos = [] } = useTiposContrato();
  const { data: alimentos = [] } = useAlimentos();
  const { mutateAsync: crearContrato } = useCrearContrato();

  const [nombreProveedor, setNombreProveedor] = useState('');
  const [tipoContratoId, setTipoContratoId] = useState<number | ''>('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [esCerrado, setEsCerrado] = useState(true);

  // Alimentos seleccionados
  const [items, setItems] = useState<ItemForm[]>([]);
  
  // Estado para el buscador
  const [busqueda, setBusqueda] = useState('');
  
  const alimentosFiltrados = busqueda
    ? alimentos.filter(a => a.nombre.toLowerCase().includes(busqueda.toLowerCase()) && !items.some(i => i.alimentoId === a.id))
    : [];

  const handleAddAlimento = (a: Alimento) => {
    setItems([...items, {
      alimentoId: a.id,
      nombre: a.nombre,
      cantidadAdjudicada: 0,
      precioUnitarioBs: 0,
    }]);
    setBusqueda('');
  };

  const getFactorConversionDia = (alimentoId: number): number => {
    const alimento = alimentos.find(a => a.id === alimentoId);
    const umCompra = alimento?.alimentosUm?.find(u => u.tipoUso === 'COMPRA');
    const umDia = alimento?.alimentosUm?.find(u => u.tipoUso === 'DIA');
    if (!umCompra || !umDia) return 1;
    return (umCompra.factor / umDia.factor);
  };

  const handleUpdateItem = (index: number, campo: keyof ItemForm, valor: number) => {
    const nuevosItems = [...items];
    nuevosItems[index] = { ...nuevosItems[index], [campo]: isNaN(valor) ? 0 : valor };
    setItems(nuevosItems);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreProveedor || !tipoContratoId || !fechaInicio || !fechaFin) {
      alert('Por favor llene los campos obligatorios del contrato.');
      return;
    }
    
    if (items.length === 0) {
      alert('Debe agregar al menos un alimento al contrato.');
      return;
    }

    // Validar que los precios sean > 0, si es cerrado validar cantidades
    for (const item of items) {
      if (item.precioUnitarioBs <= 0) {
        alert(`El alimento ${item.nombre} debe tener un precio unitario mayor a 0.`);
        return;
      }
      if (esCerrado && item.cantidadAdjudicada <= 0) {
        alert(`El contrato es cerrado. El alimento ${item.nombre} debe tener una cantidad adjudicada mayor a 0.`);
        return;
      }
    }

    try {
      await crearContrato({
        tipoContratoId: Number(tipoContratoId),
        nombreProveedor,
        fechaInicio,
        fechaFin,
        items
      });
      navigate('/contratos');
    } catch (error) {
      console.error(error);
      alert('Ocurrió un error al crear el contrato.');
    }
  };

  return (
    <div>
      <div className="seccion-header">
        <button 
          className="btn-secundario" 
          style={{ width: 36, height: 36, padding: 0, justifyContent: 'center' }}
          onClick={() => navigate('/contratos')}
          title="Volver"
        >
          <ArrowLeftIcon style={{ width: 16, height: 16 }} />
        </button>
        <div>
          <h2 className="seccion-titulo">Nuevo Contrato</h2>
          <p className="seccion-subtitulo">Dar de alta un nuevo contrato y sus ítems de alimentos.</p>
        </div>
      </div>

      <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Cabecera del Contrato */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-primary)', marginBottom: 16 }}>Datos del Contrato</h3>
          <form id="form-contrato" onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label className="form-label">Proveedor</label>
              <input 
                type="text" 
                className="input-field" 
                value={nombreProveedor}
                onChange={e => setNombreProveedor(e.target.value)}
                placeholder="Nombre del proveedor o empresa"
                required
              />
            </div>
            <div>
              <label className="form-label">Tipo de Contrato</label>
              <select 
                className="input-field" 
                value={tipoContratoId} 
                onChange={e => setTipoContratoId(Number(e.target.value))}
                required
              >
                <option value="">Seleccione...</option>
                {tipos.map(t => (
                  <option key={t.id} value={t.id}>{t.nombre}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="form-label">Fecha Inicio</label>
              <input 
                type="date" 
                className="input-field" 
                value={fechaInicio}
                onChange={e => setFechaInicio(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="form-label">Fecha Fin</label>
              <input 
                type="date" 
                className="input-field" 
                value={fechaFin}
                onChange={e => setFechaFin(e.target.value)}
                required
              />
            </div>

            <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
              <label className="form-label" style={{ marginBottom: 0 }}>¿Es Contrato Cerrado?</label>
              <input 
                type="checkbox" 
                checked={esCerrado}
                onChange={e => setEsCerrado(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: 'var(--color-primary)' }}
              />
              <span style={{ fontSize: 13, color: 'var(--color-outline)' }}>
                {esCerrado ? '(Se exige cantidad total adjudicada al guardar)' : '(Contrato abierto, cantidades a demanda)'}
              </span>
            </div>
          </form>
        </div>

        {/* Buscador de Alimentos */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-primary)', marginBottom: 16 }}>Agregar Alimentos</h3>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              className="input-field"
              placeholder="Escriba para buscar un alimento (Ej. Carne, Arroz, Leche)..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
            {busqueda && alimentosFiltrados.length > 0 && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, right: 0,
                background: 'white', border: '1px solid var(--color-outline-variant)', borderRadius: 8,
                marginTop: 4, zIndex: 10, maxHeight: 200, overflowY: 'auto',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}>
                {alimentosFiltrados.map(a => (
                  <div 
                    key={a.id}
                    style={{ padding: '10px 16px', cursor: 'pointer', borderBottom: '1px solid var(--color-surface-dim)' }}
                    onClick={() => handleAddAlimento(a)}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-low)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{ fontWeight: 500, color: 'var(--color-on-surface)' }}>{a.nombre}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-outline)' }}>
                      Grupo: {a.categoria?.nombre || 'General'}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {busqueda && alimentosFiltrados.length === 0 && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, right: 0,
                background: 'white', border: '1px solid var(--color-outline-variant)', borderRadius: 8,
                padding: '16px', marginTop: 4, zIndex: 10, color: 'var(--color-outline)', textAlign: 'center'
              }}>
                No se encontraron alimentos o ya fueron agregados.
              </div>
            )}
          </div>
        </div>

        {/* Lista de Items */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="tabla-datos">
            <thead>
              <tr>
                <th>Alimento</th>
                <th style={{ width: 140, textAlign: 'right' }}>
                  {esCerrado ? 'Cant. Adjudicada' : 'Cant. Base / Estimada'}
                </th>
                <th style={{ width: 140, textAlign: 'right' }}>Precio Unitario (Bs.)</th>
                <th style={{ width: 140, textAlign: 'right' }}>Equivalencia (día)</th>
                <th style={{ width: 60 }}></th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40 }}>No hay alimentos agregados.</td></tr>
              ) : (
                items.map((item, index) => {
                  const factor = getFactorConversionDia(item.alimentoId);
                  const cantidadDia = item.cantidadAdjudicada * factor;
                  const unidadDia = alimentos.find(a => a.id === item.alimentoId)?.alimentosUm?.find(u => u.tipoUso === 'DIA')?.unidadMedida?.simbolo || '?';
                  return (
                    <tr key={index}>
                      <td>{item.nombre}</td>
                      <td style={{ textAlign: 'right' }}>
                        <input 
                          type="number" step="0.01"
                          className="input-field"
                          style={{ textAlign: 'right', padding: '6px' }}
                          value={item.cantidadAdjudicada || ''}
                          onChange={e => handleUpdateItem(index, 'cantidadAdjudicada', parseFloat(e.target.value))}
                        />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <input 
                          type="number" step="0.01"
                          className="input-field"
                          style={{ textAlign: 'right', padding: '6px' }}
                          value={item.precioUnitarioBs || ''}
                          onChange={e => handleUpdateItem(index, 'precioUnitarioBs', parseFloat(e.target.value))}
                        />
                      </td>
                      <td style={{ textAlign: 'right', fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
                        {formatearNumero(cantidadDia, 2)} {unidadDia}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button onClick={() => handleRemoveItem(index)} style={{ background: 'transparent', border: 'none', color: 'var(--color-error)', cursor: 'pointer' }}>
                          <TrashIcon style={{ width: 18, height: 18 }} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <button type="submit" form="form-contrato" className="btn-primario" style={{ width: 200, justifyContent: 'center' }}>
            Guardar Contrato
          </button>
        </div>

      </div>
    </div>
  );
}
