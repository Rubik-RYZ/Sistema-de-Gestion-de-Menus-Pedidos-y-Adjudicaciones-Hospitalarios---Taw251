import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

import { useActualizarAlimento, useAlimento, useCrearAlimento, useCategoriasAlimento, useUnidadesMedida } from '../../hooks/useAlimentos';
import type { Alimento } from '../../types';

const ALIMENTO_VACIO: Omit<Alimento, 'id'> = {
  codigo: '',
  nombre: '',
  categoriaId: 1,
  costoVigenteBs: 0,
  activo: true,
  alimentosUm: [
    { umId: 1, tipoUso: 'RACION', factor: 1 },
    { umId: 1, tipoUso: 'DIA', factor: 1 },
    { umId: 1, tipoUso: 'COMPRA', factor: 1000 },
  ],
};

export default function FormularioAlimentoView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const modoEdicion = !!id;
  const [form, setForm] = useState({ ...ALIMENTO_VACIO });
  const [errores, setErrores] = useState<Record<string, string>>({});

  const { data: alimentoData, isLoading } = useAlimento(parseInt(id || '0'));
  const { mutateAsync: crearAlimento, isPending: creando } = useCrearAlimento();
  const { mutateAsync: actualizarAlimento, isPending: actualizando } = useActualizarAlimento();
  const { data: categoriasAlimento = [] } = useCategoriasAlimento();
  const { data: unidadesMedida = [] } = useUnidadesMedida();
  const guardando = creando || actualizando;

  useEffect(() => {
    if (modoEdicion && alimentoData) {
      setForm({
        codigo:          alimentoData.codigo,
        nombre:          alimentoData.nombre,
        categoriaId:     alimentoData.categoriaId,
        activo:          alimentoData.activo,
        costoVigenteBs:  alimentoData.costoVigenteBs ?? 0,
        alimentosUm:     alimentoData.alimentosUm ?? ALIMENTO_VACIO.alimentosUm,
      });
    }
  }, [modoEdicion, alimentoData]);

  const racionUm = form.alimentosUm?.find(u => u.tipoUso === 'RACION');
  const diaUm = form.alimentosUm?.find(u => u.tipoUso === 'DIA');
  const compraUm = form.alimentosUm?.find(u => u.tipoUso === 'COMPRA');

  // Etiquetas dinámicas para los factores
  const getFactorLabel = (tipoUso: 'RACION' | 'DIA' | 'COMPRA') => {
    let umId = 0;
    let abrev = '';
    if (tipoUso === 'RACION') umId = racionUm?.umId ?? 1;
    else if (tipoUso === 'DIA') umId = diaUm?.umId ?? 1;
    else umId = compraUm?.umId ?? 1;
    const unidad = unidadesMedida.find(u => u.id === umId);
    abrev = unidad?.abreviatura || '?';
    // Si la unidad es de masa (gramo, kilogramo) podemos usar "Gramos por"
    const unidadesMasa = [1, 2]; // ids de Gramo y Kilogramo
    if (unidadesMasa.includes(umId)) {
      return `Gramos por ${abrev}`;
    }
    return `Factor (${abrev})`;
  };

  const relacionUnidades = (racionUm?.factor || 0) > 0
    ? ((compraUm?.factor || 0) / (racionUm?.factor || 1)).toFixed(2)
    : '—';
  
  const unidadRacionAbr = unidadesMedida.find((u) => u.id === racionUm?.umId)?.abreviatura ?? '';
  const unidadDiaAbr = unidadesMedida.find((u) => u.id === diaUm?.umId)?.abreviatura ?? '';
  const unidadCompraAbr = unidadesMedida.find((u) => u.id === compraUm?.umId)?.abreviatura ?? '';

  function handleCampo<K extends keyof typeof form>(campo: K, valor: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErrores((prev) => { const e = { ...prev }; delete e[campo]; return e; });
  }

  function handleUm(tipoUso: 'RACION'|'DIA'|'COMPRA', campo: 'umId'|'factor', valor: number) {
    setForm(prev => {
      const ums = [...(prev.alimentosUm || [])];
      const index = ums.findIndex(u => u.tipoUso === tipoUso);
      if (index >= 0) {
        ums[index] = { ...ums[index], [campo]: valor };
      } else {
        ums.push({ umId: 1, tipoUso, factor: valor });
      }
      return { ...prev, alimentosUm: ums };
    });
  }

  function validar(): boolean {
    const e: Record<string, string> = {};
    if (!form.codigo.trim())   e.codigo  = 'El código es obligatorio';
    if (!form.nombre.trim())   e.nombre  = 'El nombre es obligatorio';
    if ((racionUm?.factor || 0) <= 0)  e.factorRacion = 'Debe ser mayor a 0';
    if ((compraUm?.factor || 0) <= 0)  e.factorCompra = 'Debe ser mayor a 0';
    if ((form.costoVigenteBs ?? 0) < 0) e.precioReferencia = 'No puede ser negativo';
    setErrores(e);
    return Object.keys(e).length === 0;
  }

  function limpiarDatosParaApi(data: any) {
    const { alimentosUm, ...resto } = data;
    return {
      ...resto,
      costoVigenteBs: Number(resto.costoVigenteBs) || 0,
      alimentosUm: alimentosUm?.map(({ umId, tipoUso, factor, nombrePorcion }: any) => ({
        umId,
        tipoUso,
        factor: Number(factor),
        nombrePorcion: nombrePorcion || null,
      })) || [],
    };
  }

  async function handleGuardar() {
    if (!validar()) return;
    try {
      const datosLimpios = limpiarDatosParaApi(form);
      if (modoEdicion) {
        await actualizarAlimento({ id: parseInt(id!), data: datosLimpios });
      } else {
        await crearAlimento(datosLimpios);
      }
      navigate('/catalogo');
    } catch (error) {
      console.error('Error al guardar alimento:', error);
    }
  }

  const enUso = modoEdicion && parseInt(id!) <= 3;

  if (modoEdicion && isLoading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Cargando alimento...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn-ghost" onClick={() => navigate('/catalogo')} style={{ padding: '7px 10px' }}>
          <ArrowLeftIcon style={{ width: 16, height: 16 }} />
        </button>
        <div>
          <h2 className="seccion-titulo">
            {modoEdicion ? `Editar alimento` : 'Nuevo alimento'}
          </h2>
          {modoEdicion && (
            <p className="seccion-subtitulo">
              Código: <strong>{form.codigo}</strong>
            </p>
          )}
        </div>
      </div>
      {modoEdicion && enUso && (
        <div className="alerta-aviso" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <ExclamationTriangleIcon style={{ width: 16, height: 16, flexShrink: 0, marginTop: 1 }} />
            <span>
              Este alimento está siendo usado en <strong>menús activos</strong> y/o{' '}
              <strong>contratos vigentes</strong>. Los cambios en unidades o precio
              se propagarán a los cálculos existentes.
            </span>
          </div>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>
        <div className="card">
          <h3 style={{
            fontFamily: 'var(--font-display)', fontSize: 12, fontWeight: 700,
            color: 'var(--color-primary)', marginBottom: 16, textTransform: 'uppercase',
            letterSpacing: '0.04em'
          }}>
           Datos básicos
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 14 }}>
            <div className="form-group">
              <label className="input-label">Código *</label>
              <input
                className="input-field"
                style={errores.codigo ? { borderColor: 'var(--color-error)' } : {}}
                value={form.codigo}
                onChange={(e) => handleCampo('codigo', e.target.value)}
                placeholder="ej: CAR-001"
              />
              {errores.codigo && <span style={{ fontSize: 11, color: 'var(--color-error)' }}>{errores.codigo}</span>}
            </div>
            <div className="form-group">
              <label className="input-label">Nombre *</label>
              <input
                className="input-field"
                style={errores.nombre ? { borderColor: 'var(--color-error)' } : {}}
                value={form.nombre}
                onChange={(e) => handleCampo('nombre', e.target.value)}
                placeholder="ej: Pollo entero"
              />
              {errores.nombre && <span style={{ fontSize: 11, color: 'var(--color-error)' }}>{errores.nombre}</span>}
            </div>
          </div>
          <div className="form-group" style={{ marginTop: 14 }}>
            <label className="input-label">Categoría de alimento *</label>
            <select
              className="input-field"
              value={form.categoriaId || ''}
              onChange={(e) => handleCampo('categoriaId', parseInt(e.target.value))}
            >
              {categoriasAlimento.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.nombre}</option>
              ))}
            </select>
          </div>
          <div style={{ marginTop: 14 }}>
            <label className="toggle-label">
              <div className="toggle-switch">
                <input
                  type="checkbox"
                  checked={form.activo}
                  onChange={(e) => handleCampo('activo', e.target.checked)}
                />
                <span className="toggle-slider" />
              </div>
              {form.activo ? 'Activo — disponible en menús y pedidos' : 'Inactivo — no aparecerá en nuevos menús ni pedidos'}
            </label>
          </div>
        </div>
        <div className="card">
          <h3 style={{
            fontFamily: 'var(--font-display)', fontSize: 12, fontWeight: 700,
            color: 'var(--color-primary)', marginBottom: 16, textTransform: 'uppercase',
            letterSpacing: '0.04em'
          }}>
           Unidades y conversión
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {/* RACIÓN */}
            <div className="form-group">
              <label className="input-label">Unidad de ración (porción)</label>
              <select
                className="input-field"
                value={racionUm?.umId || 1}
                onChange={(e) => handleUm('RACION', 'umId', parseInt(e.target.value))}
              >
                {unidadesMedida.map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre} ({u.abreviatura})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="input-label">{getFactorLabel('RACION')}</label>
              <input
                type="number" min="0.001" step="0.001"
                className="input-field"
                style={errores.factorRacion ? { borderColor: 'var(--color-error)' } : {}}
                value={racionUm?.factor || 1}
                onChange={(e) => handleUm('RACION', 'factor', parseFloat(e.target.value) || 0)}
              />
            </div>
            
            {/* DÍA */}
            <div className="form-group">
              <label className="input-label">Unidad de día (Pedido)</label>
              <select
                className="input-field"
                value={diaUm?.umId || 1}
                onChange={(e) => handleUm('DIA', 'umId', parseInt(e.target.value))}
              >
                {unidadesMedida.map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre} ({u.abreviatura})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="input-label">{getFactorLabel('DIA')}</label>
              <input
                type="number" min="0.001" step="0.001"
                className="input-field"
                value={diaUm?.factor || 1}
                onChange={(e) => handleUm('DIA', 'factor', parseFloat(e.target.value) || 0)}
              />
            </div>

            {/* COMPRA */}
            <div className="form-group">
              <label className="input-label">Unidad de compra</label>
              <select
                className="input-field"
                value={compraUm?.umId || 1}
                onChange={(e) => handleUm('COMPRA', 'umId', parseInt(e.target.value))}
              >
                {unidadesMedida.map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre} ({u.abreviatura})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="input-label">{getFactorLabel('COMPRA')}</label>
              <input
                type="number" min="0.001" step="0.001"
                className="input-field"
                style={errores.factorCompra ? { borderColor: 'var(--color-error)' } : {}}
                value={compraUm?.factor || 1000}
                onChange={(e) => handleUm('COMPRA', 'factor', parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>  
          <div style={{
            marginTop: 14, background: 'var(--color-surface-container)',
            borderRadius: 10, padding: '10px 14px',
            display: 'flex', alignItems: 'center', gap: 8
          }}>
            <InformationCircleIcon style={{ width: 15, height: 15, color: 'var(--color-primary)', flexShrink: 0 }} />
            <span style={{ fontSize: 12.5, color: 'var(--color-on-surface-variant)' }}>
              <strong style={{ color: 'var(--color-on-surface)' }}>
                1 {unidadCompraAbr || 'u. compra'} = {relacionUnidades} {unidadRacionAbr || 'u. ración'}
              </strong>
            </span>
          </div>
        </div>

        <div className="card">
          <h3 style={{
            fontFamily: 'var(--font-display)', fontSize: 12, fontWeight: 700,
            color: 'var(--color-primary)', marginBottom: 4, textTransform: 'uppercase',
            letterSpacing: '0.04em'
          }}>
            Precio de referencia
          </h3>
          <div className="form-group" style={{ marginTop: 12 }}>
            <label className="input-label">Precio unitario de referencia (Bs.)</label>
            <input
              type="number" min="0" step="0.01"
              className="input-field"
              style={errores.precioReferencia ? { borderColor: 'var(--color-error)' } : {}}
              value={form.costoVigenteBs ?? 0}
              onChange={(e) => handleCampo('costoVigenteBs', parseFloat(e.target.value) || 0)}
              placeholder="0.00"
            />
            <div className="alerta-info" style={{ marginTop: 10 }}>
              <InformationCircleIcon style={{ width: 14, height: 14, display: 'inline', marginRight: 4, verticalAlign: -2 }} />
              Este valor se actualiza automáticamente al registrar un nuevo contrato activo para la categoría de este alimento.
            </div>
          </div>
        </div>
      </div>
      <div style={{
        display: 'flex', justifyContent: 'flex-end', gap: 10,
        marginTop: 24, paddingTop: 20,
        borderTop: '1px solid rgba(189,203,181,0.2)'
      }}>
        <button className="btn-secundario" onClick={() => navigate('/catalogo')}>
          Cancelar
        </button>
        <button
          className="btn-primario"
          onClick={handleGuardar}
          disabled={guardando}
        >
          {guardando ? 'Guardando...' : (modoEdicion ? 'Guardar cambios' : 'Crear alimento')}
        </button>
      </div>
    </div>
  );
}