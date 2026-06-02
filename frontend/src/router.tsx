import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import LoginView from './views/auth/LoginView';

import ListaAlimentosView      from './views/catalogo/ListaAlimentosView';
import FormularioAlimentoView  from './views/catalogo/FormularioAlimentoView';

import ListaPlanesView         from './views/menu/ListaPlanesView';
import EditorPlanView          from './views/menu/EditorPlanView';
import CantidadesDiaView       from './views/menu/CantidadesDiaView';

import PanelPedidosView        from './views/pedidos/PanelPedidosView';
import PedidoDiarioView        from './views/pedidos/PedidoDiarioView';
import PedidoSemanalView       from './views/pedidos/PedidoSemanalView';

import ListaContratosView      from './views/contratos/ListaContratosView';
import DetalleContratoView     from './views/contratos/DetalleContratoView';
import FormularioContratoView  from './views/contratos/FormularioContratoView';

import PlanificacionContratoView from './views/planificacion/PlanificacionContratoView';

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginView /> } />
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/login" replace />} />

          <Route path="/catalogo"              element={<ListaAlimentosView />} />
          <Route path="/catalogo/nuevo"        element={<FormularioAlimentoView />} />
          <Route path="/catalogo/:id/editar"   element={<FormularioAlimentoView />} />

          <Route path="/menu"                           element={<ListaPlanesView />} />
          <Route path="/menu/:idPlan"                   element={<EditorPlanView />} />
          <Route path="/menu/:idPlan/dia/:diaSemana"    element={<CantidadesDiaView />} />

          <Route path="/pedidos"                        element={<PanelPedidosView />} />
          <Route path="/pedidos/diario/:fecha"          element={<PedidoDiarioView />} />
          <Route path="/pedidos/semanal/:semana/:cat"   element={<PedidoSemanalView />} />

          <Route path="/contratos"             element={<ListaContratosView />} />
          <Route path="/contratos/nuevo"       element={<FormularioContratoView />} />
          <Route path="/contratos/:id"         element={<DetalleContratoView />} />
          <Route path="/contratos/:id/editar"  element={<FormularioContratoView />} />

          <Route path="/planificacion"         element={<PlanificacionContratoView />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
