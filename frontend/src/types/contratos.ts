import { type Alimento } from "./catalogo";

// ─── tipo_contrato ────────────────────────────────────────────────────────
export interface TipoContrato {
  id: number;
  nombre: string;
  diasEntrega?: DiaEntregaTipoContrato[];
}

// ─── dia_entrega_tipo_contrato ────────────────────────────────────────────
export interface DiaEntregaTipoContrato {
  tipoContratoId: number;
  diaSemana: number; // 1-7
}

// ─── contrato ─────────────────────────────────────────────────────────────
export interface Contrato {
  id: number;
  tipoContratoId: number;
  nombreProveedor: string;
  fechaInicio: string;
  fechaFin: string;
  tipoContrato?: TipoContrato;
  items?: ContratoItem[];
}

// ─── contrato_item ────────────────────────────────────────────────────────
export interface ContratoItem {
  id: number;
  contratoId: number;
  alimentoId: number;
  cantidadAdjudicada: number;
  precioUnitarioBs: number;
  saldoArrastre: number;
  alimento?: Alimento;
}

// ─── pedido_semanal ───────────────────────────────────────────────────────
export type EstadoPedido = "BORRADOR" | "EMITIDO";

export interface PedidoSemanal {
  id: number;
  planMenuId: number;
  contratoId: number;
  numeroSemana: number;
  fechaGeneracion: string;
  estado: EstadoPedido;
  contrato?: Contrato;
  detalles?: PedidoSemanalDetalle[];
}

// ─── pedido_semanal_detalle ───────────────────────────────────────────────
export interface PedidoSemanalDetalle {
  id: number;
  pedidoSemanalId: number;
  contratoItemId: number;
  diaEntrega: number; // 1-7
  cantidadSolicitada: number;
  contratoItem?: ContratoItem;
}
