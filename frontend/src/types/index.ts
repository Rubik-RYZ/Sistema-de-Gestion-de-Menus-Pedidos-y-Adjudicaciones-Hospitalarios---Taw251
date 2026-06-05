import { z } from "zod";
const authSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  password: z.string(),
  token: z.string(),
});

type Auth = z.infer<typeof authSchema>;
export type UserLoginForm = Pick<Auth, "email" | "password">;

export interface UnidadMedida {
  id: number;
  nombre: string;
  abreviatura: string;
}
export type NombreCategoria =
  | "CARNES"
  | "FRESCOS"
  | "LACTEOS_YOGURT"
  | "SECOS"
  | "PANADERIA";
export interface CategoriaProveedor {
  id: number;
  nombre: NombreCategoria;
  etiqueta: string;
}
export type DiaSemana = "SAB" | "DOM" | "LUN" | "MAR" | "MIE" | "JUE" | "VIE";
export interface DiaEntregaCategoria {
  id: number;
  idCategoria: number;
  diaSemana: DiaSemana;
}
export type Region = "ALTIPLANO" | "VALLE" | "LLANO";
export interface FactorCorreccionAlimento {
  id: number;
  idAlimento: number;
  region: Region;
  factor: number;
}
export interface Alimento {
  id: number;
  codigo: string;
  nombre: string;
  idUnidadRacion: number;
  gramosPorUnidadRacion: number;
  idUnidadCompra: number;
  gramosPorUnidadCompra: number;
  multiploRedondeo: number;
  idCategoriaProveedor: number;
  activo: boolean;
  precioReferencia?: number;
  unidadRacion?: UnidadMedida;
  unidadCompra?: UnidadMedida;
  categoriaProveedor?: CategoriaProveedor;
  factoresCorreccion?: FactorCorreccionAlimento[];
  promedioNacional?: number;
}
export interface TipoDieta {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
}
export interface TiempoComida {
  id: number;
  nombre: string;
  orden: number;
  activo: boolean;
}
export type NombreCategoriaPreparacion =
  | "NORMAL"
  | "SOBREALIMENTO"
  | "ASTRINGENTE"
  | "HIPERPROTEICA"
  | "POSTRE"
  | "REFRESCO";
export interface CategoriaPreparacion {
  id: number;
  nombre: NombreCategoriaPreparacion;
  etiqueta: string;
}
export type EstadoPlan = "ACTIVO" | "BORRADOR" | "VENCIDO" | "ARCHIVADO";
export interface PlanMenu {
  id: number;
  idTipoDieta: number;
  nombre: string;
  fechaInicio: string;
  nSemanas: number;
  recurrencia: number;
  activo: boolean;
  estado: EstadoPlan;
  tipoDieta?: TipoDieta;
  semanas?: SemanaMenu[];
  comensalesPorSemana?: ComensalSemana[];
  fechaFin?: string;
}
export interface ComensalSemana {
  id: number;
  idPlan: number;
  numeroSemana: number;
  nComensales: number;
}
export interface SemanaMenu {
  id: number;
  idPlan: number;
  numeroSemana: number;
  dias?: DiaMenu[];
}
export interface DiaMenu {
  id: number;
  idSemanaMenu: number;
  diaSemana: number;
  fechaReal?: string;
  asignaciones?: AsignacionTiempoComida[];
}
export interface AsignacionTiempoComida {
  id: number;
  idDiaMenu: number;
  idTiempoComida: number;
  tiempoComida?: TiempoComida;
  preparaciones?: Preparacion[];
}
export interface Preparacion {
  id: number;
  idAsignacion: number;
  idCategoriaPrep: number;
  nombre: string;
  orden: number;
  nComensales?: number;
  categoriaPrep?: CategoriaPreparacion;
  ingredientes?: IngredientePreparacion[];
}
export interface IngredientePreparacion {
  id: number;
  idPreparacion: number;
  idAlimento: number;
  cantidadPorComensal: number;
  orden: number;
  alimento?: Alimento;
  cantidadTotalRacion?: number;
  cantidadTotalCompra?: number;
  costoEstimado?: number;
}
export type EstadoContrato = "ACTIVO" | "VENCIDO" | "PROXIMO" | "BORRADOR";
export interface Contrato {
  id: number;
  idCategoriaProveedor: number;
  nombreProveedor: string;
  fechaInicio: string;
  fechaFin: string;
  activo: boolean;
  estado: EstadoContrato;
  categoriaProveedor?: CategoriaProveedor;
  alimentos?: ContratoAlimento[];
}
export interface ContratoAlimento {
  id: number;
  idContrato: number;
  idAlimento: number;
  cantidadAdjudicada: number;
  precioUnitario: number;
  saldoArrastre: number;
  incluido: boolean;
  alimento?: Alimento;
  totalIngresado?: number;
  saldoDisponible?: number;
  promedioSemanalMenu?: number;
  promedioSemanalReal?: number;
  proyeccionA?: number;
  proyeccionB?: number;
  proyeccionC?: number;
}
export type EstadoPedido = "BORRADOR" | "EMITIDO" | "CERRADO";
export interface PedidoSemanal {
  id: number;
  idPlan: number;
  idCategoriaProveedor: number;
  numeroSemana: number;
  fechaGeneracion: string;
  estado: EstadoPedido;
  categoriaProveedor?: CategoriaProveedor;
  detalles?: DetallePedidoSemanal[];
}
export interface DetallePedidoSemanal {
  id: number;
  idPedidoSemanal: number;
  idContratoAlimento: number;
  diaEntrega: DiaSemana;
  cantidadSolicitada: number;
  cantidadRecepcionada?: number;
  contratoAlimento?: ContratoAlimento;
}
export interface PedidoDiario {
  id: number;
  idPlan: number;
  numeroSemana: number;
  diaSemana: number;
  fecha: string;
  estado: EstadoPedido;
  detalles?: DetallePedidoDiario[];
}
export interface DetallePedidoDiario {
  id: number;
  idPedidoDiario: number;
  idAlimento: number;
  cantidadCalculada: number;
  cantidadRedondeada: number;
  cantidadSolicitar: number;
  idUnidadMedida: number;
  alimento?: Alimento;
  unidadMedida?: UnidadMedida;
}
export type EstadoPedidoCategoria =
  | "SIN_GENERAR"
  | "BORRADOR"
  | "EMITIDO"
  | "CON_RECEPCIONES_PENDIENTES";
export interface FilaPlanificacionContrato {
  idAlimento: number;
  alimento?: Alimento;
  unidad?: UnidadMedida;
  saldoDisponibleActual: number;
  promedioSemanalMenu: number;
  mesesProgramados: number;
  consumoTotalNMeses: number;
  cantidadAdjudicar: number;
  costoEstimado: number;
  requiereAdjudicacion: boolean;
}
export interface ConfiguracionSistema {
  regionActiva: Region;
  tiemposComidaActivos: TiempoComida[];
  categoriasPreparacion: CategoriaPreparacion[];
}
export const ETIQUETAS_CATEGORIA: Record<NombreCategoria, string> = {
  CARNES: "Carnes",
  FRESCOS: "Víveres Frescos",
  LACTEOS_YOGURT: "Lácteos / Yogurt",
  SECOS: "Secos / Especias",
  PANADERIA: "Panadería",
};
export const ETIQUETAS_ESTADO_PLAN: Record<EstadoPlan, string> = {
  ACTIVO: "Activo",
  BORRADOR: "Borrador",
  VENCIDO: "Vencido",
  ARCHIVADO: "Archivado",
};
export const ETIQUETAS_ESTADO_PEDIDO: Record<EstadoPedido, string> = {
  BORRADOR: "Borrador",
  EMITIDO: "Emitido",
  CERRADO: "Cerrado",
};
export const ETIQUETAS_CATEGORIA_PREP: Record<
  NombreCategoriaPreparacion,
  string
> = {
  NORMAL: "Normal",
  SOBREALIMENTO: "Sobrealimento",
  ASTRINGENTE: "Astringente",
  HIPERPROTEICA: "Hiperproteica",
  POSTRE: "Postre",
  REFRESCO: "Refresco",
};
export const DIAS_SEMANA_ETIQUETAS: Record<DiaSemana, string> = {
  SAB: "Sábado",
  DOM: "Domingo",
  LUN: "Lunes",
  MAR: "Martes",
  MIE: "Miércoles",
  JUE: "Jueves",
  VIE: "Viernes",
};
export const ORDEN_DIAS: DiaSemana[] = [
  "SAB",
  "DOM",
  "LUN",
  "MAR",
  "MIE",
  "JUE",
  "VIE",
];
