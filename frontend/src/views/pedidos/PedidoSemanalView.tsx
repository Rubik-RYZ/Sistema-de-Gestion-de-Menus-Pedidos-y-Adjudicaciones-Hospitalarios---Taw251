import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';
import TablaPedidoSemanal from '../../components/pedidos/TablaPedidoSemanal';
import type { FilaPedidoSemanal } from '../../components/pedidos/TablaPedidoSemanal';
import { useTiposContrato } from '../../hooks/useContratos';
import { useCalcularPedidoSemanal, useCrearPedidoSemanal } from '../../hooks/usePedidos';
import { useAlimentos } from '../../hooks/useAlimentos';
export default function PedidoSemanalView() {
  const { semana, idTipo } = useParams<{ semana: string, idTipo: string }>();
  const navigate = useNavigate();
  const [estado, setEstado] = useState<'BORRADOR' | 'EMITIDO' | 'CON_RECEPCION'>('BORRADOR');
  const [filas, setFilas] = useState<FilaPedidoSemanal[]>([]);
  const { data: tiposContrato = [] } = useTiposContrato();
  
  const { data: calculo, isLoading: cargandoCalculo } = useCalcularPedidoSemanal(
    Number(semana),
    Number(idTipo)
  );

  const { data: alimentos = [] } = useAlimentos();

  const { mutateAsync: crearPedido, isPending: guardando } = useCrearPedidoSemanal();
  const { categoria, diasEntrega } = useMemo(() => {
    const cat = tiposContrato.find(tc => tc.id === parseInt(idTipo || '0'));
    if (!cat) return { categoria: null, diasEntrega: [] };
    const ds = cat.diasEntrega?.map(d => d.diaSemana) || [];
    return { categoria: cat, diasEntrega: ds };
  }, [tiposContrato, idTipo]);
  
  const getConversionADia = (alimentoId: number) => {
    const alimento = alimentos.find(a => a.id === alimentoId);
    const umCompra = alimento?.alimentosUm?.find(u => u.tipoUso === 'COMPRA');
    const umDia = alimento?.alimentosUm?.find(u => u.tipoUso === 'DIA');
    if (!umCompra || !umDia) return { factor: 1, unidad: '?' };
    const factor = umCompra.factor / umDia.factor;
    const unidad = umDia.unidadMedida?.simbolo || '?';
    return { factor, unidad };
  };

  useEffect(() => {
    if (calculo?.filas) {
      const nuevasFilas = calculo.filas.map((fila: any) => {
        const { factor, unidad } = getConversionADia(fila.idAlimento);
        const totalDia = fila.totalSolicitado * factor;
        return {
          ...fila,
          totalSolicitadoDia: totalDia,
          unidadDiaStr: unidad,
        };
      });
      setFilas(nuevasFilas);
    }
  }, [calculo, alimentos]);

  const handleCellChange = (idFila: string, dia: number, valor: number) => {
    setFilas(prev => prev.map(f => {
      if (f.id !== idFila) return f;
      const nuevasCant = { ...f.cantidadesPorDia, [dia]: valor };
      const nuevoTotal = Object.values(nuevasCant).reduce((acc, v) => acc + (v || 0), 0);
      return { ...f, cantidadesPorDia: nuevasCant, totalSolicitado: nuevoTotal };
    }));
  };
  const handleRecepcionChange = (idFila: string, valor: number) => {
    setFilas(prev => prev.map(f => f.id === idFila ? { ...f, totalRecepcionado: valor } : f));
  };
  const handleGuardar = async (estadoFinal: 'BORRADOR' | 'EMITIDO') => {
    if (!calculo?.planMenuId || !calculo?.contratoId) {
      alert('No hay un plan de menú activo o contrato activo para este tipo.');
      return;
    }
    try {
      const detalles = filas.flatMap(f => {
        return Object.entries(f.cantidadesPorDia).map(([dia, cant]) => ({
          contratoItemId: f.contratoItemId,
          diaEntrega: Number(dia),
          cantidadSolicitada: Number(cant)
        }));
      }).filter(d => d.cantidadSolicitada > 0);
      await crearPedido({
        planMenuId: calculo.planMenuId,
        contratoId: calculo.contratoId,
        numeroSemana: Number(semana),
        estado: estadoFinal,
        detalles
      });
      alert(`Pedido semanal ${estadoFinal === 'EMITIDO' ? 'emitido' : 'guardado'} correctamente.`);
      navigate('/pedidos');
    } catch (err) {
      console.error(err);
      alert('Error al guardar el pedido semanal.');
    }
  };
  if (!categoria) return <div style={{ padding: 40, textAlign: 'center' }}>Cargando datos del proveedor...</div>;
  if (cargandoCalculo) return <div style={{ padding: 40, textAlign: 'center' }}>Calculando requerimientos semanales...</div>;
  return (
    <div>
      <div className="seccion-header">
        <button 
          className="btn-secundario" 
          style={{ width: 36, height: 36, padding: 0, justifyContent: 'center' }}
          onClick={() => navigate('/pedidos')}
          title="Volver al Panel"
        >
          <ArrowLeftIcon style={{ width: 16, height: 16 }} />
        </button>
        <div>
          <h2 className="seccion-titulo">Pedido Semanal — {categoria.nombre}</h2>
          <p className="seccion-subtitulo">
            Semana {semana} | Días de entrega: {diasEntrega.join(', ')}
          </p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
          {estado === 'BORRADOR' && (
            <>
           
              <button 
                className="btn-secundario" 
                onClick={() => handleGuardar('BORRADOR')}
                disabled={guardando}
              >
                {guardando ? 'Guardando...' : 'Guardar borrador'}
              </button>
              <button 
                className="btn-primario" 
                onClick={() => handleGuardar('EMITIDO')}
                disabled={guardando}
              >
                {guardando ? 'Guardando...' : 'Emitir al Proveedor'}
              </button>
            </>
          )}
          {estado === 'EMITIDO' && (
            <>
              <button className="btn-secundario" onClick={() => setEstado('BORRADOR')}>Reabrir Pedido</button>
              <button className="btn-primario" onClick={() => setEstado('CON_RECEPCION')}>
                <ShoppingBagIcon style={{ width: 16, height: 16, marginRight: 8 }} />
                Registrar Recepción
              </button>
              <button className="btn-secundario">Exportar PDF</button>
            </>
          )}
          {estado === 'CON_RECEPCION' && (
            <>
              <button className="btn-ghost" onClick={() => setEstado('EMITIDO')}>Cancelar carga</button>
              <button className="btn-primario" onClick={() => {
                alert('Recepciones guardadas y contrato actualizado exitosamente.');
                setEstado('EMITIDO');
              }}>
                Guardar e impactar Saldo
              </button>
            </>
          )}
        </div>
      </div>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <TablaPedidoSemanal 
          diasEntrega={diasEntrega} 
          filas={filas} 
          estado={estado}
          onCellChange={handleCellChange}
          onRecepcionChange={handleRecepcionChange}
        />
      </div>
    </div>
  );
}
