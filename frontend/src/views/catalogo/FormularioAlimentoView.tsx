import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import type { Alimento, NombreCategoria } from '../../types';
import { calcularPromedioNacional } from '../../utils/formato';
import alimentosData  from '../../data/alimentos.json';
import unidadesData   from '../../data/unidades.json';
import categoriasData from '../../data/categorias.json';

const CATEGORIAS_PROVEEDOR = (
  categoriasData as { categoriasProveedor: { id: number; nombre: NombreCategoria; etiqueta: string }[] }
).categoriasProveedor;

const UNIDADES = unidadesData as { id: number; nombre: string; abreviatura: string }[];

const ALIMENTO_VACIO: Omit<Alimento, 'id'> = {
  codigo: '',
  nombre: '',
  idUnidadRacion: 1,
  gramosPorUnidadRacion: 1,
  idUnidadCompra: 1,
  gramosPorUnidadCompra: 1000,
  multiploRedondeo: 0.5,
  idCategoriaProveedor: 1,
  activo: true,
  precioReferencia: 0,
  factoresCorreccion: [
    { id: 0, idAlimento: 0, region: 'ALTIPLANO', factor: 1 },
    { id: 0, idAlimento: 0, region: 'VALLE',     factor: 1 },
    { id: 0, idAlimento: 0, region: 'LLANO',     factor: 1 },
  ],
};

export default function FormularioAlimentoView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const modoEdicion = !!id;
  const [form, setForm] = useState({ ...ALIMENTO_VACIO });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [guardado, setGuardado] = useState(false);

  useEffect(() => {
    if (modoEdicion) {
      const alimento = (alimentosData as Alimento[]).find((a) => a.id === parseInt(id!));
      if (alimento) {
        setForm({
          codigo:                alimento.codigo,
          nombre:                alimento.nombre,
          idUnidadRacion:        alimento.idUnidadRacion,
          gramosPorUnidadRacion: alimento.gramosPorUnidadRacion,
          idUnidadCompra:        alimento.idUnidadCompra,
          gramosPorUnidadCompra: alimento.gramosPorUnidadCompra,
          multiploRedondeo:      alimento.multiploRedondeo,
          idCategoriaProveedor:  alimento.idCategoriaProveedor,
          activo:                alimento.activo,
          precioReferencia:      alimento.precioReferencia ?? 0,
          factoresCorreccion:    alimento.factoresCorreccion ?? ALIMENTO_VACIO.factoresCorreccion,
        });
      }
    }
  }, [id, modoEdicion]);

  const promedioNacional = calcularPromedioNacional(form.factoresCorreccion ?? []);
  const relacionUnidades = form.gramosPorUnidadRacion > 0
    ? (form.gramosPorUnidadCompra / form.gramosPorUnidadRacion).toFixed(2)
    : '—';
  const unidadRacionAbr  = UNIDADES.find((u) => u.id === form.idUnidadRacion)?.abreviatura  ?? '';
  const unidadCompraAbr  = UNIDADES.find((u) => u.id === form.idUnidadCompra)?.abreviatura  ?? '';

  function handleCampo<K extends keyof typeof form>(campo: K, valor: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErrores((prev) => { const e = { ...prev }; delete e[campo]; return e; });
  }

  function handleFactor(region: 'ALTIPLANO' | 'VALLE' | 'LLANO', valor: number) {
    setForm((prev) => ({
      ...prev,
      factoresCorreccion: (prev.factoresCorreccion ?? []).map((f) =>
        f.region === region ? { ...f, factor: valor } : f
      ),
    }));
  }

  function validar(): boolean {
    const e: Record<string, string> = {};
    if (!form.codigo.trim())   e.codigo  = 'El código es obligatorio';
    if (!form.nombre.trim())   e.nombre  = 'El nombre es obligatorio';
    if (form.gramosPorUnidadRacion <= 0)  e.gramosPorUnidadRacion = 'Debe ser mayor a 0';
    if (form.gramosPorUnidadCompra <= 0)  e.gramosPorUnidadCompra  = 'Debe ser mayor a 0';
    if (form.multiploRedondeo  <= 0)      e.multiploRedondeo  = 'Debe ser mayor a 0';
    if ((form.precioReferencia ?? 0) < 0) e.precioReferencia = 'No puede ser negativo';
    setErrores(e);
    return Object.keys(e).length === 0;
  }

  function handleGuardar() {
    if (!validar()) return;
    setGuardado(true);
    setTimeout(() => navigate('/catalogo'), 1000);
  }

  const enUso = modoEdicion && parseInt(id!) <= 3;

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
            <label className="input-label">Categoría de proveedor *</label>
            <select
              className="input-field"
              value={form.idCategoriaProveedor}
              onChange={(e) => handleCampo('idCategoriaProveedor', parseInt(e.target.value))}
            >
              {CATEGORIAS_PROVEEDOR.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.etiqueta}</option>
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
            <div className="form-group">
              <label className="input-label">Unidad de ración</label>
              <select
                className="input-field"
                value={form.idUnidadRacion}
                onChange={(e) => handleCampo('idUnidadRacion', parseInt(e.target.value))}
              >
                {UNIDADES.map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre} ({u.abreviatura})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="input-label">Gramos por unidad de ración</label>
              <input
                type="number" min="0.001" step="0.001"
                className="input-field"
                style={errores.gramosPorUnidadRacion ? { borderColor: 'var(--color-error)' } : {}}
                value={form.gramosPorUnidadRacion}
                onChange={(e) => handleCampo('gramosPorUnidadRacion', parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="form-group">
              <label className="input-label">Unidad de compra</label>
              <select
                className="input-field"
                value={form.idUnidadCompra}
                onChange={(e) => handleCampo('idUnidadCompra', parseInt(e.target.value))}
              >
                {UNIDADES.map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre} ({u.abreviatura})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="input-label">Gramos por unidad de compra</label>
              <input
                type="number" min="0.001" step="0.001"
                className="input-field"
                style={errores.gramosPorUnidadCompra ? { borderColor: 'var(--color-error)' } : {}}
                value={form.gramosPorUnidadCompra}
                onChange={(e) => handleCampo('gramosPorUnidadCompra', parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>  
          <div className="form-group" style={{ marginTop: 14 }}>
            <label className="input-label">Múltiplo de redondeo </label>
            <input
              type="number" min="0.001" step="0.001"
              className="input-field"
              style={errores.multiploRedondeo ? { borderColor: 'var(--color-error)' } : {}}
              value={form.multiploRedondeo}
              onChange={(e) => handleCampo('multiploRedondeo', parseFloat(e.target.value) || 0)}
              placeholder="ej: 0.5"
            />
            <span style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', marginTop: 2 }}>
              Las cantidades del pedido se redondean hacia arriba al múltiplo indicado.
            </span>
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
           Factores de corrección regional
          </h3>
          <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginBottom: 16 }}>
            El sistema usa el factor de la región configurada en el hospital.{' '}
            <strong>Actualmente: VALLE</strong>
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            {(['ALTIPLANO', 'VALLE', 'LLANO'] as const).map((region) => {
              const fc = (form.factoresCorreccion ?? []).find((f) => f.region === region);
              return (
                <div key={region} className="form-group">
                  <label className="input-label">{region.charAt(0) + region.slice(1).toLowerCase()}</label>
                  <input
                    type="number" min="0.01" step="0.01"
                    className="input-field"
                    value={fc?.factor ?? 1}
                    onChange={(e) => handleFactor(region, parseFloat(e.target.value) || 1)}
                  />
                </div>
              );
            })}
          </div>
          <div style={{
            marginTop: 14, background: 'var(--color-surface-container)',
            borderRadius: 10, padding: '10px 14px',
            display: 'flex', alignItems: 'center', gap: 8
          }}>
            <InformationCircleIcon style={{ width: 15, height: 15, color: 'var(--color-primary)', flexShrink: 0 }} />
            <span style={{ fontSize: 12.5, color: 'var(--color-on-surface-variant)' }}>
              Promedio nacional (calculado):{' '}
              <strong style={{ color: 'var(--color-on-surface)', fontSize: 14 }}>
                {promedioNacional.toFixed(4)}
              </strong>
              <span style={{ marginLeft: 4, fontSize: 11 }}>(Altiplano + Valle + Llano) / 3</span>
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
              value={form.precioReferencia ?? 0}
              onChange={(e) => handleCampo('precioReferencia', parseFloat(e.target.value) || 0)}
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
          style={guardado ? { background: '#166534', opacity: 0.9 } : {}}
          disabled={guardado}
        >
          {guardado ? '✓ Guardado — redirigiendo...' : (modoEdicion ? 'Guardar cambios' : 'Crear alimento')}
        </button>
      </div>
    </div>
  );
}
