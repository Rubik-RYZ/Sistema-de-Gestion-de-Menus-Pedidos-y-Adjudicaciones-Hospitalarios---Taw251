// ─── unidad_medida ─────────────────────────────────────────────────────────
export interface UnidadMedida {
  id: number;
  nombre: string;
  simbolo: string;
}

// ─── categoria_alimento ────────────────────────────────────────────────────
export interface CategoriaAlimento {
  id: number;
  nombre: string;
}

// ─── alimento_um ───────────────────────────────────────────────────────────
export type TipoUsoUm = "RACION" | "DIA" | "COMPRA" | "ADICIONAL";

export interface AlimentoUm {
  id?: number;
  alimentoId?: number;
  umId: number;
  tipoUso: TipoUsoUm;
  factor: number;
  nombrePorcion?: string | null;
  unidadMedida?: UnidadMedida;
}

// ─── alimento ──────────────────────────────────────────────────────────────
export interface Alimento {
  id: number;
  codigo: string;
  nombre: string;
  categoriaId: number | null;
  costoVigenteBs: number | null;
  activo: boolean;
  categoria?: CategoriaAlimento;
  alimentosUm?: AlimentoUm[];
}

// ─── categoria_preparacion ─────────────────────────────────────────────────
export interface CategoriaPreparacion {
  id: number;
  nombre: string;
}

// ─── preparacion_alimento (ingredientes de una preparacion) ────────────────
export interface PreparacionAlimento {
  preparacionId: number;
  alimentoId: number;
  cantidadPorcionDefault: number | null;
  orden: number;
  alimento?: Alimento;
}

// ─── preparacion ──────────────────────────────────────────────────────────
export interface Preparacion {
  id: number;
  nombre: string;
  categoriaPrepId: number | null;
  activo: boolean;
  categoria?: CategoriaPreparacion;
  ingredientes?: PreparacionAlimento[];
}
