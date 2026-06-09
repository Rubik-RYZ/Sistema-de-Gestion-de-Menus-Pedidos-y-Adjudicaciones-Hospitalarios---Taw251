import { Navigate, Outlet } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext';
import { type RolUsuario } from '../../types';

interface ProtectedRouteProps {
  allowedRoles?: RolUsuario[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { usuario, isLoading } = useAuthContext();

  if (isLoading) {
    return <div style={{ padding: 48, textAlign: 'center' }}>Cargando sesión...</div>;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(usuario.rol)) {
    return <Navigate to="/menu" replace />; // O una vista de "No autorizado"
  }

  return <Outlet />;
}
