import { DocumentCheckIcon } from '@heroicons/react/24/outline';

interface Props {
  fecha: string;
  estado: string;
}

export default function CabeceraSUS({ fecha, estado }: Props) {
  return (
    <div style={{ 
      background: 'white', 
      padding: 32, 
      border: '1px solid var(--color-outline-variant)', 
      borderRadius: 16, 
      marginBottom: 24,
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      boxShadow: '0 2px 4px rgba(0,0,0,0.03)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ 
            width: 60, height: 60, 
            background: 'var(--color-primary-container)', 
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-on-primary-container)'
          }}>
            <DocumentCheckIcon style={{ width: 32, height: 32 }} />
          </div>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--color-on-surface)', letterSpacing: '-0.02em', marginBottom: 4 }}>
              HOSPITAL MUNICIPAL MODELO COREA
            </h1>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-primary)' }}>
              UNIDAD DE NUTRICIÓN Y DIETOTERAPIA
            </p>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: 12, color: 'var(--color-outline)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
            Formulario de Pedido Diario
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--color-surface-low)', padding: '6px 12px', borderRadius: 24 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: estado === 'EMITIDO' ? 'var(--color-success)' : 'var(--color-warning)' }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-on-surface)' }}>
              {estado === 'EMITIDO' ? 'EMITIDO (Solo Lectura)' : 'BORRADOR'}
            </span>
          </div>
        </div>
      </div>
      <hr style={{ borderTop: '1px solid var(--color-outline-variant)', margin: '4px 0' }} />
      <div style={{ display: 'flex', gap: 48 }}>
        <div>
          <span style={{ display: 'block', fontSize: 11, color: 'var(--color-outline)', fontWeight: 600, marginBottom: 4 }}>FECHA DE REQUERIMIENTO</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-on-surface)' }}>{fecha}</span>
        </div>
        <div>
          <span style={{ display: 'block', fontSize: 11, color: 'var(--color-outline)', fontWeight: 600, marginBottom: 4 }}>SOLICITANTE</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-on-surface)' }}>Nutricionista Jefe</span>
        </div>
      </div>
    </div>
  );
}
