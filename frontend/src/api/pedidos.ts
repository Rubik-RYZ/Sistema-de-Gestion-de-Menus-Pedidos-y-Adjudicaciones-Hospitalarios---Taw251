import api from "../lib/axios";
export interface PedidoDiarioDetalle {
  alimentoId: number;
  cantidadSolicitada: number;
  alimento?: any;
}
export interface PedidoDiario {
  id?: number;
  planMenuId: number;
  fechaPedido: string;
  estado: string;
  detalles?: PedidoDiarioDetalle[];
}
export interface PedidoSemanalDetalle {
  contratoItemId: number;
  diaEntrega: number;
  cantidadSolicitada: number;
  contratoItem?: any;
}
export interface PedidoSemanal {
  id?: number;
  planMenuId: number;
  contratoId: number;
  numeroSemana: number;
  fechaGeneracion?: string;
  estado: string;
  contrato?: any;
  detalles?: PedidoSemanalDetalle[];
}
export async function calcularPedidoDiario(fecha: string): Promise<any[]> {
  const { data } = await api.get(`/pedidos/calcular-diario?fecha=${fecha}`);
  return data;
}
export async function calcularPedidoSemanal(
  semana: number,
  tipoContratoId: number,
): Promise<any[]> {
  const { data } = await api.get(
    `/pedidos/calcular-semanal?semana=${semana}&tipoContratoId=${tipoContratoId}`,
  );
  return data;
}
export async function getPedidosSemanales(): Promise<PedidoSemanal[]> {
  const { data } = await api.get("/pedidos/semanal");
  return data;
}
export async function getPedidoSemanal(id: number): Promise<PedidoSemanal> {
  const { data } = await api.get(`/pedidos/semanal/${id}`);
  return data;
}
export async function createPedidoSemanal(
  pedido: PedidoSemanal,
): Promise<PedidoSemanal> {
  const { data } = await api.post("/pedidos/semanal", pedido);
  return data;
}
export async function updateEstadoPedidoSemanal(
  id: number,
  estado: string,
): Promise<PedidoSemanal> {
  const { data } = await api.patch(`/pedidos/semanal/${id}/estado`, { estado });
  return data;
}
