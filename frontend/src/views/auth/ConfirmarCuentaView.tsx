import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { useConfirmarCuenta } from '../../hooks/useAuth';

export default function ConfirmarCuentaView() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [mensaje, setMensaje] = useState('');

  const { data, error, isLoading } = useConfirmarCuenta(token || '');

  useEffect(() => {
    if (!token) {
      setMensaje('No se proporcionó un token válido.');
    }
  }, [token]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f3fde2 0%, #d4dec4 100%)',
      padding: '24px',
    }}>
      <div style={{
        background: 'white',
        padding: '48px',
        borderRadius: 24,
        boxShadow: '0 12px 48px rgba(22,30,14,0.12)',
        maxWidth: 480,
        width: '100%',
        textAlign: 'center',
      }}>
        {isLoading && (
          <div>
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Confirmando tu cuenta...</div>
            <div style={{ fontSize: 14, color: 'var(--color-on-surface-variant)' }}>
              Espera un momento por favor.
            </div>
          </div>
        )}

        {!isLoading && (error || !token) && (
          <div>
            <XCircleIcon style={{ width: 64, color: 'var(--color-error)', margin: '0 auto 16px' }} />
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Error en la confirmación</div>
            <div style={{ fontSize: 14, color: 'var(--color-on-surface-variant)', marginBottom: 32 }}>
              {error ? (error as any)?.response?.data?.message || 'El enlace no es válido o ha expirado.' : mensaje}
            </div>
            <Link to="/login" className="btn-primario" style={{ display: 'inline-block', textDecoration: 'none' }}>
              Volver a Inicio de Sesión
            </Link>
          </div>
        )}

        {!isLoading && data && (
          <div>
            <CheckCircleIcon style={{ width: 64, color: 'var(--color-primary)', margin: '0 auto 16px' }} />
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>¡Cuenta Confirmada!</div>
            <div style={{ fontSize: 14, color: 'var(--color-on-surface-variant)', marginBottom: 32 }}>
              Tu dirección de correo ha sido validada exitosamente. Ya puedes acceder al sistema.
            </div>
            <Link to="/login" className="btn-primario" style={{ display: 'inline-block', textDecoration: 'none' }}>
              Ir a Iniciar Sesión
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
