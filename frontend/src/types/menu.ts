// ─── tipo_dieta ───────────────────────────────────────────────────────────
export interface TipoDieta {
  id: number;
  nombre: string;
  descripcion?: string | null;
}

// ─── tiempo_comida ────────────────────────────────────────────────────────
export interface TiempoComida {
  id: number;
  nombre: string;
  orden: number;
}

// ─── plan_menu ────────────────────────────────────────────────────────────
export type EstadoPlan = "ACTIVO" | "BORRADOR" | "VENCIDO" | "ARCHIVADO";

export interface PlanMenu {
  id: number;
  nombre: string;
  tipoDietaId: number;
  fechaInicio: string;
  nSemanas: number;
  recurrencia: number;
  activo: boolean;
  estado?: EstadoPlan;
  tipoDieta?: TipoDieta;
}

// ─── elemento_menu ────────────────────────────────────────────────────────
export interface ElementoMenu {
  id: number;
  planMenuId: number;
  numeroSemana: number;
  diaSemana: number;           // 1=Lunes … 7=Domingo (CHECK constraint en BD)
  tiempoComidaId: number;
  preparacionId: number | null;
  nombrePreparacion: string;
  categoriaPrepId: number | null;
  comensales: number;
  orden: number;
  ingredientes?: import('./catalogo').ElementoMenuAlimento[];
}

// ─── elemento_menu_alimento ───────────────────────────────────────────────
export interface ElementoMenuAlimento {
  id: number;
  elementoMenuId: number;
  alimentoId: number;
  cantidadPorcion: number;
  orden: number;
}
