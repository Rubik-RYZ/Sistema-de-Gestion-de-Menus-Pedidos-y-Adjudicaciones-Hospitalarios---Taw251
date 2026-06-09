import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import HomeRedirect from './components/auth/HomeRedirect';

// Vistas Públicas
import LoginView from './views/auth/LoginView';
import RegistroView from './views/auth/RegistroView';
import ConfirmarCuentaView from './views/auth/ConfirmarCuentaView';

// Vistas Privadas
import UsuariosView from './views/admin/UsuariosView';
import LogsAccesoView from './views/admin/LogsAccesoView';
import ListaAlimentosView from './views/catalogo/ListaAlimentosView';
import FormularioAlimentoView from './views/catalogo/FormularioAlimentoView';
import ListaPreparacionesView from './views/preparaciones/ListaPreparacionesView';
import FormularioPreparacionView from './views/preparaciones/FormularioPreparacionView';
import ListaPlanesView from './views/menu/ListaPlanesView';
import EditorPlanView from './views/menu/EditorPlanView';
import NuevoPlanView from './views/menu/NuevoPlanView';
import CantidadesDiaView from './views/menu/CantidadesDiaView';
import PanelPedidosView from './views/pedidos/PanelPedidosView';
import PedidoDiarioView from './views/pedidos/PedidoDiarioView';
import PedidoSemanalView from './views/pedidos/PedidoSemanalView';
import ListaContratosView from './views/contratos/ListaContratosView';
import DetalleContratoView from './views/contratos/DetalleContratoView';
import FormularioContratoView from './views/contratos/FormularioContratoView';
import PlanificacionContratoView from './views/planificacion/PlanificacionContratoView';

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas Públicas */}
        <Route path="/login" element={<LoginView />} />
        <Route path="/registro" element={<RegistroView />} />
        <Route path="/confirmar-cuenta" element={<ConfirmarCuentaView />} />

        {/* Middleware de Autenticación Global */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            
            {/* El punto de entrada evalúa dinámicamente el destino */}
            <Route index element={<HomeRedirect />} />

            {/* Rutas para todos los usuarios autenticados */}
            <Route path="/catalogo"              element={<ListaAlimentosView />} />
            <Route path="/catalogo/nuevo"        element={<FormularioAlimentoView />} />
            <Route path="/catalogo/:id/editar"   element={<FormularioAlimentoView />} />
            <Route path="/preparaciones"         element={<ListaPreparacionesView />} />
            <Route path="/preparaciones/nueva"   element={<FormularioPreparacionView />} />
            <Route path="/preparaciones/:id/editar" element={<FormularioPreparacionView />} />
            <Route path="/menu"                           element={<ListaPlanesView />} />
            <Route path="/menu/nuevo"                     element={<NuevoPlanView />} />
            <Route path="/menu/:idPlan"                   element={<EditorPlanView />} />
            <Route path="/menu/:idPlan/semana/:semana/dia/:diaSemana" element={<CantidadesDiaView />} />
            <Route path="/pedidos"                        element={<PanelPedidosView />} />
            <Route path="/pedidos/diario/:fecha"          element={<PedidoDiarioView />} />
            <Route path="/pedidos/semanal/:semana/tipo/:idTipo"   element={<PedidoSemanalView />} />
            <Route path="/contratos"             element={<ListaContratosView />} />
            <Route path="/contratos/nuevo"       element={<FormularioContratoView />} />
            <Route path="/contratos/:id"         element={<DetalleContratoView />} />
            <Route path="/contratos/:id/editar"  element={<FormularioContratoView />} />
            <Route path="/planificacion"         element={<PlanificacionContratoView />} />

            {/* Middleware de Autorización por Rol (Nativo con tu Outlet) */}
            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin/usuarios" element={<UsuariosView />} />
              <Route path="/admin/logs"     element={<LogsAccesoView />} />
            </Route>

          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
