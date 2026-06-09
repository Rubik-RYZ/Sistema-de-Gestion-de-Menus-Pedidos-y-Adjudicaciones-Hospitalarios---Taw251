import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CalendarDaysIcon,
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CircleStackIcon,
  BeakerIcon,
  UsersIcon,
  ShieldCheckIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import { useAuthContext } from '../context/AuthContext';
import { ROLE_CONFIGS } from '../config/roles';

function obtenerNumeroSemana(): number {
  const hoy = new Date();
  const inicio = new Date(hoy.getFullYear(), 0, 1);
  const dias = Math.floor((hoy.getTime() - inicio.getTime()) / 86400000);
  return Math.ceil((dias + inicio.getDay() + 1) / 7);
}

function formatearFechaHoy(): string {
  return new Date().toLocaleDateString('es-BO', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });
}



export default function AppLayout() {
  const { usuario, cerrarSesion } = useAuthContext();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await cerrarSesion();
    navigate('/login');
  };

  const semana = obtenerNumeroSemana();
  const fecha  = formatearFechaHoy();
  const fechaFormatada = fecha.charAt(0).toUpperCase() + fecha.slice(1);

  return (

    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-header-logo">
            <BeakerIcon style={{ width: 24, height: 24, color: '#60e059' }} />
            <div>
              <h1>Nutrición y Dietoterapia</h1>
            </div>
          </div>
          <p>Hospital</p>
        </div>
        <nav className="sidebar-nav">
          {usuario && ROLE_CONFIGS[usuario.rol as keyof typeof ROLE_CONFIGS]?.menus.map((menuSection, index) => (
            <div key={index}>
              <span className="sidebar-nav-label" style={menuSection.section ? { marginTop: 24 } : {}}>
                {menuSection.section || ''}
              </span>
              {menuSection.items.map(({ ruta, etiqueta, Icono }) => (
                <NavLink
                  key={ruta}
                  to={ruta}
                  className={({ isActive }) => `nav-item${isActive ? ' activo' : ''}`}
                >
                  <Icono />
                  <span>{etiqueta}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <span className="topbar-titulo">Sistema de Gestión de Menu y Pedidos Hospitalaria</span>
          <div className="topbar-info">
            <span className="topbar-fecha">{fechaFormatada}</span>
            <span className="topbar-semana">Semana {semana}</span>
            <div className="topbar-usuario" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="topbar-avatar" style={{ background: 'var(--color-primary)', color: 'white' }}>
                  {usuario?.nombre.charAt(0).toUpperCase() || 'U'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 600, fontSize: 13, lineHeight: 1 }}>{usuario?.nombre}</span>
                  <span style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', lineHeight: 1, marginTop: 4 }}>
                    {usuario?.rol === 'ADMIN' ? 'Administrador' : 'Nutricionista'}
                  </span>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="btn-ghost" 
                style={{ padding: 6, color: 'var(--color-error)' }}
                title="Cerrar sesión"
              >
                <ArrowRightOnRectangleIcon style={{ width: 20 }} />
              </button>
            </div>
          </div>
        </header>
        <main className="content-scroll">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
