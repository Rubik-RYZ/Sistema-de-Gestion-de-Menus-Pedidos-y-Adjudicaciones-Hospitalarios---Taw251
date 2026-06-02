import type { Contrato } from '../types';
import contratosData from '../data/contratos.json';
export async function getContratos(): Promise<Contrato[]> {
  return Promise.resolve(contratosData as Contrato[]);
}
export async function getContrato(id: number): Promise<Contrato | undefined> {
  return Promise.resolve((contratosData as Contrato[]).find((c) => c.id === id));
}
export async function createContrato(data: Omit<Contrato, 'id'>): Promise<Contrato> {
  return Promise.resolve({ ...data, id: Date.now() } as Contrato);
}
export async function updateContrato(id: number, data: Partial<Contrato>): Promise<Contrato> {
  const contrato = (contratosData as Contrato[]).find((c) => c.id === id);
  if (!contrato) throw new Error(`Contrato ${id} no encontrado`);
  return Promise.resolve({ ...contrato, ...data });
}
