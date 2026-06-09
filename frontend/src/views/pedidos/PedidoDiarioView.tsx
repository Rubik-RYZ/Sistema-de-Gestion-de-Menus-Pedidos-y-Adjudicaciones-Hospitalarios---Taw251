import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import CabeceraSUS from '../../components/pedidos/CabeceraSUS';
import TablaPedidoDiario from '../../components/pedidos/TablaPedidoDiario';
import { usePedidoDiario } from '../../hooks/usePedidos';
import { formatearFecha } from '../../utils/formato';

export default function PedidoDiarioView() {
  const { fecha } = useParams<{ fecha: string }>();
  const navigate = useNavigate();
  
  // Usamos el endpoint dinamico. El queryKey incluye la fecha, y React Query hace el cache
  const { data: filas = [], isLoading, isError } = usePedidoDiario(fecha || '');

  return (
    <div>
      <div className="seccion-header">
        <button 
          className="btn-secundario" 
          style={{ width: 36, height: 36, padding: 0, justifyContent: 'center' }}
          onClick={() => navigate('/pedidos')}
          title="Volver"
        >
          <ArrowLeftIcon style={{ width: 16, height: 16 }} />
        </button>
        <div>
          <h2 className="seccion-titulo">Pedido a Economato</h2>
          <p className="seccion-subtitulo">Requerimiento diario generado dinámicamente.</p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
          <button className="btn-primario" onClick={() => window.print()}>
            Exportar PDF
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <CabeceraSUS fecha={fecha ? formatearFecha(fecha) : ''} estado="VISTA PREVIA" />
        
        {isLoading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-outline)' }}>
            Calculando pedido diario...
          </div>
        ) : isError ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'red' }}>
            Hubo un error al calcular el pedido. Asegúrese de que haya un plan de menú activo y contratos vigentes.
          </div>
        ) : (
          <TablaPedidoDiario filas={filas} soloLectura={true} />
        )}
      </div>
    </div>
  );
}

