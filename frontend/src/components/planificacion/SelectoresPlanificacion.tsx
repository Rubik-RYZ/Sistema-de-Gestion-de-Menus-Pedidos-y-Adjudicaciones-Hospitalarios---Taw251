import { useState } from 'react';
import { ETIQUETAS_CATEGORIA, type NombreCategoria } from '../../types';
interface Props {
  onCalcular: (idCategoria: number, mesesProgramados: number) => void;
  cargando?: boolean;
}
const CATEGORIAS: { id: number; nombre: NombreCategoria }[] = [
  { id: 1, nombre: "CARNES" },
  { id: 2, nombre: "FRESCOS" },
  { id: 3, nombre: "LACTEOS_YOGURT" },
  { id: 4, nombre: "SECOS" },
  { id: 5, nombre: "PANADERIA" },
];
export default function SelectoresPlanificacion({ onCalcular, cargando }: Props) {
  const [categoriaId, setCategoriaId] = useState<number>(1);
  const [meses, setMeses] = useState<number>(6);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCalcular(categoriaId, meses);
  };
  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
      <div style={{ minWidth: 220 }}>
        <label className="label-input">Categoría de Proveedor</label>
        <select 
          className="input-field"
          value={categoriaId}
          onChange={(e) => setCategoriaId(Number(e.target.value))}
          disabled={cargando}
        >
          {CATEGORIAS.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {ETIQUETAS_CATEGORIA[cat.nombre]}
            </option>
          ))}
        </select>
      </div>
      <div style={{ minWidth: 160 }}>
        <label className="label-input">Meses a Programar</label>
        <input 
          type="number" 
          className="input-field"
          min={1}
          max={24}
          value={meses}
          onChange={(e) => setMeses(Math.max(1, Math.min(24, Number(e.target.value))))}
          disabled={cargando}
        />
      </div>
      <button 
        type="submit" 
        className="btn-primario"
        disabled={cargando}
      >
        {cargando ? 'Calculando...' : 'Calcular Planificación'}
      </button>
    </form>
  );
}
