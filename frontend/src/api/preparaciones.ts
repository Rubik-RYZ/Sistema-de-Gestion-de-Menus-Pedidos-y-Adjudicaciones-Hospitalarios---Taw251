import api from "../lib/axios";

export interface CategoriaPreparacion {
  id: number;
  nombre: string;
}

export interface PreparacionAlimento {
  alimentoId: number;
  cantidadPorcionDefault: number;
  orden: number;
  alimento?: import("./catalogo").Alimento;
}

export interface Preparacion {
  id: number;
  nombre: string;
  categoriaPrepId: number | null;
  activo: boolean;
  categoria?: CategoriaPreparacion;
  ingredientes: PreparacionAlimento[];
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
  formData: Omit<Preparacion, "id" | "categoria">,
): Promise<Preparacion> {
  const { data } = await api.post("/preparaciones", formData);
  return data;
}

export async function updatePreparacion(
  id: number,
  formData: Partial<Preparacion>,
): Promise<Preparacion> {
  const { data } = await api.patch(`/preparaciones/${id}`, formData);
  return data;
}

export async function deletePreparacion(id: number): Promise<void> {
  await api.delete(`/preparaciones/${id}`);
}

export async function getCategoriasPreparacion(): Promise<
  CategoriaPreparacion[]
> {
  const { data } = await api.get("/preparaciones/categorias");
  return data;
}
