  import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getCategoriasAlimento } from '../../api/catalogo';

  interface Props {
    onCalcular: (idCategoria: number, mesesProgramados: number) => void;
    cargando?: boolean;
  }

  export default function SelectoresPlanificacion({ onCalcular, cargando }: Props) {
    const { data: categorias = [], isLoading: loadingCats } = useQuery({
      queryKey: ['categorias'],
      queryFn: getCategoriasAlimento
    });

    const [categoriaId, setCategoriaId] = useState<number>(1);
    const [meses, setMeses] = useState<number>(6);
    
    if (!loadingCats && categorias.length > 0 && !categorias.find(c => c.id === categoriaId)) {
      setCategoriaId(categorias[0].id);
    }
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onCalcular(categoriaId, meses);
    };
    // Aca cambiar por un componente Loading

    if (loadingCats) return <div>Cargando categorías...</div>;
  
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
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nombre}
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
