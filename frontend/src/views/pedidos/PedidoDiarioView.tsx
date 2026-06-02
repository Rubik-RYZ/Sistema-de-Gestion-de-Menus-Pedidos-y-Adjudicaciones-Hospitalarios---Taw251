import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import CabeceraSUS from '../../components/pedidos/CabeceraSUS';
import TablaPedidoDiario from '../../components/pedidos/TablaPedidoDiario';
import type { FilaPedidoDiario } from '../../components/pedidos/TablaPedidoDiario';
import { usePlanes } from '../../hooks/usePlanes';
import { useAlimentos } from '../../hooks/useAlimentos';
import { convertirAUnidadCompra, obtenerFactor, formatearFecha } from '../../utils/formato';
import unidadesData from '../../data/unidades.json';

export default function PedidoDiarioView() {
  const { fecha } = useParams<{ fecha: string }>();
  const navigate = useNavigate();
  const { data: planes = [] } = usePlanes();
  const { data: alimentos = [] } = useAlimentos();
  const [estado, setEstado] = useState<'BORRADOR' | 'EMITIDO'>('BORRADOR');
  const [filasState, setFilasState] = useState<FilaPedidoDiario[]>([]);
  const [generado, setGenerado] = useState(false);

  const mapaUnidades: Record<number, string> = useMemo(() => {
    return Object.fromEntries(
      (unidadesData as { id: number; abreviatura: string }[]).map((u) => [u.id, u.abreviatura])
    );
  }, []);

  useMemo(() => {
    if (generado) return;
    const planActivo = planes.find(p => p.activo);
    if (!planActivo || !alimentos.length || !fecha) return;
    const semana = planActivo.semanas?.[0];
    const nComensales = planActivo.comensalesPorSemana?.[0]?.nComensales || 100;
    const dia = semana?.dias?.[0];
    if (!dia) return;
    const mapaAlimentos = new Map<number, number>();
    dia.asignaciones?.forEach(asig => {
      asig.preparaciones?.forEach(prep => {
        const comensalesAplicados = prep.nComensales && prep.nComensales > 0 ? prep.nComensales : nComensales;
        prep.ingredientes?.forEach(ing => {
          const actual = mapaAlimentos.get(ing.idAlimento) || 0;
          const alimInfo = alimentos.find(a => a.id === ing.idAlimento);
          if (!alimInfo) return;
          const factor = obtenerFactor(alimInfo.factoresCorreccion || [], 'VALLE');
          const racionesIndividualesEnBruto = (ing.cantidadPorComensal / factor);
          const totalBrutoGr = racionesIndividualesEnBruto * comensalesAplicados;
          mapaAlimentos.set(ing.idAlimento, actual + totalBrutoGr);
        });
      });
    });
    const nuevasFilas: FilaPedidoDiario[] = [];
    mapaAlimentos.forEach((grNetosTotales, idAlimento) => {
      const alimInfo = alimentos.find(a => a.id === idAlimento);
      if (!alimInfo) return;
      const totalCompraRedondeado = convertirAUnidadCompra(
        grNetosTotales,
        alimInfo.gramosPorUnidadRacion,
        alimInfo.gramosPorUnidadCompra,
        alimInfo.multiploRedondeo
      );
      nuevasFilas.push({
        id: `alim-${idAlimento}`,
        idAlimento: idAlimento,
        nombreAlimento: alimInfo.nombre,
        unidadCompraStr: mapaUnidades[alimInfo.idUnidadCompra] || '',
        cantidadCalculada: totalCompraRedondeado,
        cantidadAjustada: totalCompraRedondeado,
        precioReferencia: alimInfo.precioReferencia || 10
      });
    });
    nuevasFilas.sort((a, b) => a.nombreAlimento.localeCompare(b.nombreAlimento));
    setFilasState(nuevasFilas);
    setGenerado(true);
  }, [planes, alimentos, fecha, mapaUnidades, generado]);

  const handleEmitir = () => {
    setEstado('EMITIDO');
  };

  const handleReabrir = () => {
    setEstado('BORRADOR');
  };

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
          <p className="seccion-subtitulo">Revisión y emisión del requerimiento diario.</p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
          {estado === 'BORRADOR' ? (
            <>
              <button className="btn-secundario">Guardar borrador</button>
              <button className="btn-primario" onClick={handleEmitir}>Emitir pedido</button>
            </>
          ) : (
            <>
              <button className="btn-ghost" onClick={handleReabrir}>Reabrir para edición</button>
              <button className="btn-primario">Exportar PDF</button>
            </>
          )}
        </div>
      </div>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <CabeceraSUS fecha={fecha ? formatearFecha(fecha) : ''} estado={estado} />
        <TablaPedidoDiario 
          filas={filasState} 
          soloLectura={estado === 'EMITIDO'} 
          onFilasChange={setFilasState} 
        />
      </div>
    </div>
  );
}
