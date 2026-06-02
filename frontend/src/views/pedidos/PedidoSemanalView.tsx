import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';
import TablaPedidoSemanal from '../../components/pedidos/TablaPedidoSemanal';
import type { FilaPedidoSemanal } from '../../components/pedidos/TablaPedidoSemanal';
import { useAlimentos } from '../../hooks/useAlimentos';
import categoriasData from '../../data/categorias.json';
import unidadesData from '../../data/unidades.json';
import { type NombreCategoria, type DiaSemana } from '../../types';

export default function PedidoSemanalView() {
  const { semana, cat } = useParams<{ semana: string, cat: NombreCategoria }>();
  const navigate = useNavigate();
  const [estado, setEstado] = useState<'BORRADOR' | 'EMITIDO' | 'CON_RECEPCION'>('BORRADOR');
  const [filas, setFilas] = useState<FilaPedidoSemanal[]>([]);
  const [generado, setGenerado] = useState(false);

  const { categoria, diasEntrega } = useMemo(() => {
    const cats = categoriasData.categoriasProveedor as { id: number, nombre: string, etiqueta: string }[];
    const dias = categoriasData.diasEntregaCategoria as { idCategoria: number, diaSemana: DiaSemana }[];
    const catEncontrada = cats.find(c => c.nombre === cat);
    if (!catEncontrada) return { categoria: null, diasEntrega: [] };
    const ds = dias.filter(d => d.idCategoria === catEncontrada.id).map(d => d.diaSemana);
    return { categoria: catEncontrada, diasEntrega: ds };
  }, [cat]);

  const mapaUnidades: Record<number, string> = useMemo(() => {
    return Object.fromEntries(
      (unidadesData as { id: number; abreviatura: string }[]).map((u) => [u.id, u.abreviatura])
    );
  }, []);

  const { data: alimentos = [] } = useAlimentos();

  useMemo(() => {
    if (generado || !categoria || alimentos.length === 0) return;
    const alimentosCat = alimentos.filter(a => a.idCategoriaProveedor === categoria.id);
    const nuevasFilas: FilaPedidoSemanal[] = alimentosCat.map(alim => {
      const mockCantidades: Partial<Record<DiaSemana, number>> = {};
      let total = 0;
      diasEntrega.forEach(dia => {
        const val = Math.round(Math.random() * 50);
        if (Math.random() > 0.5) {
          mockCantidades[dia] = val;
          total += val;
        }
      });
      return {
        id: `ped-${alim.id}`,
        idAlimento: alim.id,
        nombreAlimento: alim.nombre,
        unidadCompraStr: mapaUnidades[alim.idUnidadCompra] || '',
        saldoDisponibleContrato: Math.floor(Math.random() * 500) - 50,
        cantidadesPorDia: mockCantidades,
        totalSolicitado: total,
        totalRecepcionado: null
      };
    }).filter(f => f.totalSolicitado > 0 || f.saldoDisponibleContrato < 50);
    setFilas(nuevasFilas);
    setGenerado(true);
  }, [alimentos, categoria, diasEntrega, mapaUnidades, generado]);

  const handleCellChange = (idFila: string, dia: DiaSemana, valor: number) => {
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

  if (!categoria) return <div style={{ padding: 40, textAlign: 'center' }}>Categoría no encontrada</div>;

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
          <h2 className="seccion-titulo">Pedido Semanal — {categoria.etiqueta}</h2>
          <p className="seccion-subtitulo">
            Semana {semana} | Entregas programadas: {diasEntrega.join(', ')}
          </p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
          {estado === 'BORRADOR' && (
            <>
              <button className="btn-secundario">Guardar borrador</button>
              <button className="btn-primario" onClick={() => setEstado('EMITIDO')}>Emitir al Proveedor</button>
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
