import { type EstadoPlan } from "./menu";
import { type EstadoPedido } from "./contratos";
import { type Alimento, type UnidadMedida } from "./catalogo";

// ─── Tipo contrato (tipo_contrato.nombre del seed) ─────────────────────────
// Usado por PanelPedidosView y SelectoresPlanificacion.
// Cuando migren al API real, leerán de GET /tipo-contratos.
export type NombreTipoContrato = "Vínidos Secos" | "Carnes y Lácteos";
export const ETIQUETAS_TIPO_CONTRATO: Record<number, string> = {
  1: "Víveres Secos",
  2: "Carnes y Lácteos",
};

// Alias temporal para no romper imports que todavía usan el nombre viejo.
// Se migrará cuando las vistas se actualicen.
export type NombreCategoria = string;
export const ETIQUETAS_CATEGORIA: Record<string, string> = {
  CARNES: "Carnes y Lácteos",
  FRESCOS: "Víveres Frescos",
  LACTEOS_YOGURT: "Lácteos / Yogurt",
  SECOS: "Secos / Especias",
  PANADERIA: "Panadería",
};

// ─── Tipo de UI para planificación de contratos ────────────────────────────
// No es una tabla de la BD: es una proyección calculada en el backend.
export interface FilaPlanificacionContrato {
  alimento_id: number;
  nombre_alimento: string;
  unidad_compra: string;
  unidad_dia: string;
  saldo_disponible_compra: number;
  saldo_proyectado_compra: number;
  promedio_semanal_menu_dia: number;
  meses_programados: number;
  consumo_total_n_meses_dia: number;
  cantidad_adjudicar_compra: number;
  costo_estimado: number;
  requiere_adjudicacion: boolean;
}

// ─── Etiquetas de estado ────────────────────────────────────────────────────
export const ETIQUETAS_ESTADO_PLAN: Record<EstadoPlan, string> = {
  ACTIVO: "Activo",
  BORRADOR: "Borrador",
  VENCIDO: "Vencido",
  ARCHIVADO: "Archivado",
};

export const ETIQUETAS_ESTADO_PEDIDO: Record<EstadoPedido, string> = {
  BORRADOR: "Borrador",
  EMITIDO: "Emitido",
};

// ─── Días de semana (1=Lunes … 7=Domingo, igual que la BD) ─────────────────
export const DIAS_SEMANA_ETIQUETAS: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
  7: "Domingo",
};

// ─── DiaSemana: número 1-7 (igual que la BD) ───────────────────────────────────
export type DiaSemana = number;
export const ORDEN_DIAS: DiaSemana[] = [1, 2, 3, 4, 5, 6, 7];
export const ORDEN_DIAS_NUMERICO: number[] = ORDEN_DIAS;

// ─── Etiquetas de categorías de preparación ─────────────────────────────────
// En la BD categoria_preparacion.nombre es texto libre, no un enum fijo.
// Estas son las categorías del seed (generacion.sql), se mapean por id.
export const ETIQUETAS_CATEGORIA_PREP: Record<number, string> = {
  1: "Normal / Blanda",
  2: "Sobrealimento",
  3: "Hiperproteica",
  4: "Sopa",
  5: "Segundo / Plato Principal",
  6: "Líquida Completa",
};
