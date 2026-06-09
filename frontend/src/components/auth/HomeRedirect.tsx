import { Navigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext';
import { ROLE_CONFIGS } from '../../config/roles';

export default function HomeRedirect() {
  const { usuario, isLoading } = useAuthContext(); 

  // 1. Si el contexto está procesando los datos en memoria, congelamos el renderizado para evitar rebotes
  if (isLoading) {
    return <div style={{ padding: 48, textAlign: 'center' }}>Cargando sesión...</div>;
  }

  // 2. Si ya terminó de cargar y de verdad no hay usuario, mandamos al login
  if (!usuario) return <Navigate to="/login" replace />;

  // 3. Si hay usuario, resolvemos su ruta por rol de forma limpia desde la configuración
  const rolUsuario = Array.isArray(usuario.rol) ? usuario.rol[0] : usuario.rol;
  const config = ROLE_CONFIGS[rolUsuario as keyof typeof ROLE_CONFIGS];
  const destino = config ? config.defaultRoute : '/login';

  return <Navigate to={destino} replace />;
}
