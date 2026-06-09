import api from "../lib/axios";
import type { Alimento, Preparacion } from "../types";

export async function getAlimentos(): Promise<Alimento[]> {
  const { data } = await api.get("/alimentos");
  return data;
}

export async function getCategoriasAlimento(): Promise<
  { id: number; nombre: string; etiqueta?: string }[]
> {
  const { data } = await api.get("/alimentos/categorias");
  return data;
}

export async function getUnidadesMedida(): Promise<
  { id: number; nombre: string; simbolo: string; abreviatura?: string }[]
> {
  const { data } = await api.get("/alimentos/unidades");
  return data.map((u: any) => ({ ...u, abreviatura: u.simbolo }));
}

export async function getAlimento(id: number): Promise<Alimento> {
  const { data } = await api.get(`/alimentos/${id}`);
  return data;
}

export async function createAlimento(
  alimento: Omit<Alimento, "id">,
): Promise<Alimento> {
  const { data } = await api.post("/alimentos", alimento);
  return data;
}

export async function updateAlimento(
  id: number,
  alimento: Partial<Alimento>,
): Promise<Alimento> {
  const { data } = await api.patch(`/alimentos/${id}`, alimento);
  return data;
}

export async function deleteAlimento(id: number): Promise<void> {
  await api.delete(`/alimentos/${id}`);
}

export async function getPreparaciones(): Promise<Preparacion[]> {
  const { data } = await api.get("/preparaciones");
  return data;
}

export async function getPreparacion(id: number): Promise<Preparacion> {
  const { data } = await api.get(`/preparaciones/${id}`);
  return data;
}

export async function createPreparacion(
  preparacion: Omit<Preparacion, "id">,
): Promise<Preparacion> {
  const { data } = await api.post("/preparaciones", preparacion);
  return data;
}

export async function updatePreparacion(
  id: number,
  preparacion: Partial<Preparacion>,
): Promise<Preparacion> {
  const { data } = await api.patch(`/preparaciones/${id}`, preparacion);
  return data;
}

export async function deletePreparacion(id: number): Promise<void> {
  await api.delete(`/preparaciones/${id}`);
}
