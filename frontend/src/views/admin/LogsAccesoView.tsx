import { useState } from 'react';
import { useLogs } from '../../hooks/useAuth';

export default function LogsAccesoView() {
  const [page, setPage] = useState(1);
  const limit = 50;
  const { data, isLoading } = useLogs(page, limit);

  if (isLoading) return <div style={{ padding: 24 }}>Cargando logs de acceso...</div>;

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 24 }}>Logs de Acceso</h1>
      
      <div className="card-modulo" style={{ overflowX: 'auto' }}>
        <table className="tabla-datos">
          <thead>
            <tr>
              <th>ID</th>
              <th>Fecha/Hora</th>
              <th>Evento</th>
              <th>Usuario</th>
              <th>Correo</th>
              <th>Dirección IP</th>
              <th>Browser</th>
            </tr>
          </thead>
          <tbody>
            {data?.data?.map((log: any) => (
              <tr key={log.id}>
                <td style={{ color: 'var(--color-on-surface-variant)' }}>{log.id}</td>
                <td>{new Date(log.fechaHora).toLocaleString()}</td>
                <td>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: 4,
                    fontSize: 12,
                    fontWeight: 600,
                    background: log.evento === 'INGRESO' ? '#d1fae5' : '#fef3c7',
                    color: log.evento === 'INGRESO' ? '#065f46' : '#92400e',
                  }}>
                    {log.evento}
                  </span>
                </td>
                <td style={{ fontWeight: 600 }}>{log.usuario}</td>
                <td>{log.email}</td>
                <td style={{ fontFamily: 'monospace' }}>{log.ip}</td>
                <td style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={log.browser}>
                  {log.browser}
                </td>
              </tr>
            ))}
            {(!data?.data || data.data.length === 0) && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 24 }}>No hay registros de acceso.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
        <div style={{ fontSize: 14, color: 'var(--color-on-surface-variant)' }}>
          Total registros: {data?.total || 0}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button 
            className="btn-secundario" 
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
          >
            Anterior
          </button>
          <span style={{ padding: '8px 16px', background: 'white', borderRadius: 8 }}>
            Página {page}
          </span>
          <button 
            className="btn-secundario"
            disabled={!data || data.data.length < limit}
            onClick={() => setPage(p => p + 1)}
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
}
