import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTiposDieta, useCrearPlan } from '../../hooks/useMenu';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function NuevoPlanView() {
  const navigate = useNavigate();
  const { data: tiposDieta = [], isLoading: cargandoTipos } = useTiposDieta();
  const { mutateAsync: crearPlan, isPending: guardando } = useCrearPlan();

  const [nombre, setNombre] = useState('');
  const [tipoDietaId, setTipoDietaId] = useState<number | ''>('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [nSemanas, setNSemanas] = useState<number>(1);
  const [recurrencia, setRecurrencia] = useState<number>(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre || !tipoDietaId || !fechaInicio) {
      alert('Por favor complete todos los campos obligatorios.');
      return;
    }

    try {
      const nuevoPlan = await crearPlan({
        nombre,
        tipoDietaId: Number(tipoDietaId),
        fechaInicio,
        nSemanas,
        recurrencia,
        activo: true
      });
      // Navegamos al editor del plan recién creado para que puedan agregar elementos
      navigate(`/menu/${nuevoPlan.id}`);
    } catch (error) {
      console.error(error);
      alert('Ocurrió un error al crear el plan de menú.');
    }
  };

  return (
    <div>
      <div className="seccion-header">
        <button 
          className="btn-secundario" 
          style={{ width: 36, height: 36, padding: 0, justifyContent: 'center' }}
          onClick={() => navigate('/menu')}
          title="Volver"
        >
          <ArrowLeftIcon style={{ width: 16, height: 16 }} />
        </button>
        <div style={{ margin: ' auto'}}>
          <h1 className="seccion-titulo" style={{fontSize: '30px', fontWeight: '1000'}}>Nuevo Plan de Menú</h1>
          <p className="seccion-subtitulo">Configure la duración, tipo de dieta y vigencia para el nuevo menú.</p>
        </div>
      </div>

      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <div className="card">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label className="form-label">Nombre del Plan</label>
              <input 
                type="text" 
                className="input-field" 
                value={nombre}
                onChange={e => setNombre(e.target.value)}
                placeholder="Ej. Plan de Menú Invierno - Blanda"
                required
              />
            </div>

            <div>
              <label className="form-label">Tipo de Dieta</label>
              <select 
                className="input-field" 
                value={tipoDietaId} 
                onChange={e => setTipoDietaId(Number(e.target.value))}
                required
              >
                <option value="">Seleccione un tipo de dieta...</option>
                {cargandoTipos ? (
                  <option disabled>Cargando dietas...</option>
                ) : (
                  tiposDieta.map(t => (
                    <option key={t.id} value={t.id}>{t.nombre}</option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="form-label">Fecha de Inicio</label>
              <input 
                type="date" 
                className="input-field" 
                value={fechaInicio}
                onChange={e => setFechaInicio(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Duración (Semanas)</label>
                <input 
                  type="number" 
                  className="input-field" 
                  min={1} 
                  max={4}
                  value={nSemanas}
                  onChange={e => setNSemanas(parseInt(e.target.value) || 1)}
                  required
                />
              </div>
              <div>
                <label className="form-label">Recurrencia (Semanas)</label>
                <input 
                  type="number" 
                  className="input-field" 
                  min={1} 
                  value={recurrencia}
                  onChange={e => setRecurrencia(parseInt(e.target.value) || 1)}
                  required
                />
                <span style={{ fontSize: 11, color: 'var(--color-outline)', marginTop: 4, display: 'block' }}>
                  Cada cuántas semanas se repite (normalmente 1).
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <button 
                type="submit" 
                className="btn-primario" 
                style={{ width: '100%', justifyContent: 'center', height: 40 }}
                disabled={guardando}
              >
                {guardando ? 'Creando...' : 'Crear Plan de Menú'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
