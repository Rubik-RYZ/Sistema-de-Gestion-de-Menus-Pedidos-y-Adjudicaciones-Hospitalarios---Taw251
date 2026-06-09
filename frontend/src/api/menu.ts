import api from "../lib/axios";
import type {
  PlanMenu,
  ElementoMenu,
  TipoDieta,
  TiempoComida,
  CategoriaPreparacion,
} from "../types";

export async function getTiposDieta(): Promise<TipoDieta[]> {
  const { data } = await api.get("/menu/tipos-dieta");
  return data;
}

export async function getTiemposComida(): Promise<TiempoComida[]> {
  const { data } = await api.get("/menu/tiempos-comida");
  return data;
}

export async function getCategoriasPreparacion(): Promise<
  CategoriaPreparacion[]
> {
  const { data } = await api.get("/menu/categorias-preparacion");
  return data;
}

export async function getPlanes(): Promise<PlanMenu[]> {
  const { data } = await api.get("/menu/planes");
  return data;
}

export async function getPlan(id: number): Promise<PlanMenu> {
  const { data } = await api.get(`/menu/planes/${id}`);
  return data;
}

export async function createPlan(
  dto: Omit<PlanMenu, "id" | "tipoDieta" | "estado">,
): Promise<PlanMenu> {
  const { data } = await api.post("/menu/planes", dto);
  return data;
}

export async function updatePlan(
  id: number,
  dto: Partial<PlanMenu>,
): Promise<PlanMenu> {
  const { data } = await api.patch(`/menu/planes/${id}`, dto);
  return data;
}

export async function deletePlan(id: number): Promise<void> {
  await api.delete(`/menu/planes/${id}`);
}

export async function getElementosByPlan(
  planId: number,
  semana?: number,
): Promise<ElementoMenu[]> {
  const params = semana ? { semana } : {};
  const { data } = await api.get(`/menu/planes/${planId}/elementos`, {
    params,
  });
  return data;
}

export async function createElement(
  dto: Omit<ElementoMenu, "id">,
): Promise<ElementoMenu> {
  const { data } = await api.post("/menu/elementos", dto);
  return data;
}

export async function updateElemento(
  id: number,
  dto: Partial<ElementoMenu>,
): Promise<ElementoMenu> {
  const { data } = await api.patch(`/menu/elementos/${id}`, dto);
  return data;
}

export async function deleteElemento(id: number): Promise<void> {
  await api.delete(`/menu/elementos/${id}`);
}

export async function downloadMenuPdf(
  planId: number,
  semana: number,
): Promise<Blob> {
  const response = await api.get(
    `/menu/planes/${planId}/pdf?semana=${semana}`,
    {
      responseType: "blob",
    },
  );
  return response.data;
}
