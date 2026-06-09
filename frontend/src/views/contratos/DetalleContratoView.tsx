import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useContrato } from '../../hooks/useContratos';
import { formatearFecha, formatearNumero } from '../../utils/formato';

export default function DetalleContratoView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: contrato, isLoading } = useContrato(Number(id));

  if (isLoading) return <div className="estado-vacio">Cargando detalles del contrato...</div>;
  if (!contrato) return <div className="estado-vacio">Contrato no encontrado</div>;

  // Obtener unidad de compra y factor de conversión a día
  const getUnidadCompra = (item: any) => {
    const compraUm = item.alimento?.alimentosUm?.find((u: any) => u.tipoUso === 'COMPRA');
    return compraUm?.unidadMedida?.simbolo || '?';
  };

  // Convertir cantidad de compra a día
  const convertirADia = (item: any, cantidadCompra: number): { cantidad: number; unidad: string } => {
    const compraUm = item.alimento?.alimentosUm?.find((u: any) => u.tipoUso === 'COMPRA');
    const diaUm = item.alimento?.alimentosUm?.find((u: any) => u.tipoUso === 'DIA');
    if (!compraUm || !diaUm) return { cantidad: cantidadCompra, unidad: '?' };
    const factor = compraUm.factor / diaUm.factor;
    const unidad = diaUm.unidadMedida?.simbolo || '?';
    return { cantidad: cantidadCompra * factor, unidad };
  };

  const estado = new Date(contrato.fechaFin) < new Date() ? 'VENCIDO' : 'ACTIVO';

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
          <h2 className="seccion-titulo">Contrato CTR-{String(contrato.id).padStart(4, '0')}</h2>
          <p className="seccion-subtitulo">
            {contrato.nombreProveedor} – {contrato.tipoContrato?.nombre || 'Sin tipo'}
          </p>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <span className={`badge badge-${estado.toLowerCase()}`}>{estado}</span>
        </div>
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--color-outline)', textTransform: 'uppercase' }}>Fecha Inicio</div>
            <div style={{ fontWeight: 600 }}>{formatearFecha(contrato.fechaInicio)}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--color-outline)', textTransform: 'uppercase' }}>Fecha Fin</div>
            <div style={{ fontWeight: 600 }}>{formatearFecha(contrato.fechaFin)}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--color-outline)', textTransform: 'uppercase' }}>Saldo Restante Total</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--color-primary)' }}>
              {contrato.items?.reduce((acc, i) => acc + Number(i.saldoArrastre), 0).toLocaleString('es-BO') || 0}
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'auto' }}>
        <table className="tabla-datos" style={{ minWidth: 1000 }}>
          <thead>
            <tr>
              <th>Alimento</th>
              <th style={{ width: 80 }}>Unidad Compra</th>
              <th style={{ width: 130, textAlign: 'right' }}>Cant. Adjud. (Compra)</th>
              <th style={{ width: 130, textAlign: 'right' }}>Saldo Arrastre (Compra)</th>
              <th style={{ width: 130, textAlign: 'right' }}>Cant. Adjud. (Día)</th>
              <th style={{ width: 130, textAlign: 'right' }}>Saldo Arrastre (Día)</th>
              <th style={{ width: 120, textAlign: 'right' }}>Precio Unit. (Bs.)</th>
              <th style={{ width: 160, textAlign: 'right' }}>Costo Total Adjud.</th>
              <th style={{ width: 100, textAlign: 'right' }}>Progreso</th>
            </tr>
          </thead>
          <tbody>
            {!contrato.items?.length ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--color-outline)' }}>
                  Este contrato no tiene items registrados.
                </td>
              </tr>
            ) : (
              contrato.items.map((item) => {
                const cantCompra = Number(item.cantidadAdjudicada);
                const saldoCompra = Number(item.saldoArrastre);
                const precio = Number(item.precioUnitarioBs);
                const costoTotal = cantCompra * precio;
                const unidadCompra = getUnidadCompra(item);
                const { cantidad: cantDia, unidad: unidadDia } = convertirADia(item, cantCompra);
                const { cantidad: saldoDia } = convertirADia(item, saldoCompra);
                const porcentajeConsumido = cantCompra > 0 ? ((cantCompra - saldoCompra) / cantCompra) * 100 : 0;

                return (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 500 }}>{item.alimento?.nombre || `Alimento #${item.alimentoId}`}</td>
                    <td>{unidadCompra}</td>
                    <td style={{ textAlign: 'right' }}>{formatearNumero(cantCompra, 2)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600, color: saldoCompra === 0 ? 'var(--color-error)' : 'var(--color-success)' }}>
                      {formatearNumero(saldoCompra, 2)}
                    </td>
                    <td style={{ textAlign: 'right', color: 'var(--color-on-surface-variant)' }}>
                      {formatearNumero(cantDia, 2)} {unidadDia}
                    </td>
                    <td style={{ textAlign: 'right', color: 'var(--color-on-surface-variant)' }}>
                      {formatearNumero(saldoDia, 2)} {unidadDia}
                    </td>
                    <td style={{ textAlign: 'right' }}>{formatearNumero(precio, 2)}</td>
                    <td style={{ textAlign: 'right' }}>{formatearNumero(costoTotal, 2)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
                        <div style={{ width: 60, height: 6, background: 'var(--color-surface-high)', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ width: `${porcentajeConsumido}%`, height: '100%', background: porcentajeConsumido > 85 ? 'var(--color-error)' : 'var(--color-primary)' }} />
                        </div>
                        <span style={{ fontSize: 10, color: 'var(--color-on-surface-variant)' }}>
                          {porcentajeConsumido.toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}