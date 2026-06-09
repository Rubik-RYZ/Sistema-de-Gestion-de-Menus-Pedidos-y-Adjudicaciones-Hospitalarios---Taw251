import api from "../lib/axios";
import { type Alimento } from "../types";

export interface ContratoItem {
  id: number;
  alimentoId: number;
  cantidadAdjudicada: number;
  precioUnitarioBs: number;
  saldoArrastre: number;
  alimento?: Alimento;
}

export interface DiaEntrega {
  tipoContratoId: number;
  diaSemana: number;
}

export interface TipoContrato {
  id: number;
  nombre: string;
  diasEntrega: DiaEntrega[];
}

export interface Contrato {
  id: number;
  tipoContratoId: number;
  nombreProveedor: string;
  fechaInicio: string;
  fechaFin: string;
  tipoContrato?: TipoContrato;
  items?: ContratoItem[];
}

export async function getTiposContrato(): Promise<TipoContrato[]> {
  const { data } = await api.get("/contratos/tipos");
  return data;
}

export async function getContratosActivos(fecha?: string): Promise<Contrato[]> {
  const url = fecha
    ? `/contratos/activos?fecha=${fecha}`
    : "/contratos/activos";
  const { data } = await api.get(url);
  return data;
}

export async function getContrato(id: number): Promise<Contrato> {
  const { data } = await api.get(`/contratos/${id}`);
  return data;
}

export async function getContratos(): Promise<Contrato[]> {
  const { data } = await api.get("/contratos");
  return data;
}

export async function createContrato(contratoData: any): Promise<Contrato> {
  const { data } = await api.post("/contratos", contratoData);
  return data;
}
