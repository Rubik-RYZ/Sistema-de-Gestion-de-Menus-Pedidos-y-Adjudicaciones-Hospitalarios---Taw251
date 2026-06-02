import { NavLink, Outlet } from 'react-router-dom';
import {
  CalendarDaysIcon,
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CircleStackIcon,
  BeakerIcon,
} from '@heroicons/react/24/outline';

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

const modulosNav = [
  { ruta: '/menu',           etiqueta: 'Menú',                       Icono: CalendarDaysIcon },
  { ruta: '/pedidos',        etiqueta: 'Pedidos',                      Icono: ClipboardDocumentListIcon },
  { ruta: '/contratos',      etiqueta: 'Contratos',                    Icono: DocumentTextIcon },
  { ruta: '/planificacion',  etiqueta: 'Plan. Contrato',               Icono: ChartBarIcon },
  { ruta: '/catalogo',       etiqueta: 'Catálogo',                    Icono: CircleStackIcon },
];

export default function AppLayout() {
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
          <span className="sidebar-nav-label"></span>
          {modulosNav.map(({ ruta, etiqueta, Icono }) => (
            <NavLink
              key={ruta}
              to={ruta}
              className={({ isActive }) =>
                `nav-item${isActive ? ' activo' : ''}`
              }
            >
              <Icono />
              <span>{etiqueta}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <span className="topbar-titulo">Sistema de Gestión de Menu y Pedidos Hospitalaria</span>
          <div className="topbar-info">
            <span className="topbar-fecha">{fechaFormatada}</span>
            <span className="topbar-semana">Semana {semana}</span>
            <div className="topbar-usuario">
              <div className="topbar-avatar">N</div>
              <span>Nutricionista</span>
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
