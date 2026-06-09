import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPlanes,
  getPlan,
  createPlan,
  updatePlan,
  deletePlan,
  getElementosByPlan,
  createElement,
  updateElemento,
  deleteElemento,
  getTiposDieta,
  getTiemposComida,
  getCategoriasPreparacion,
} from "../api/menu";
import type { PlanMenu, ElementoMenu } from "../types";

const KEYS = {
  planes: ["menu", "planes"] as const,
  plan: (id: number) => ["menu", "plan", id] as const,
  elementos: (planId: number, semana?: number) =>
    ["menu", "elementos", planId, semana] as const,
  tiposDieta: ["menu", "tipos-dieta"] as const,
  tiemposComida: ["menu", "tiempos-comida"] as const,
  categoriasPrep: ["menu", "categorias-prep"] as const,
};

export function useTiposDieta() {
  return useQuery({
    queryKey: KEYS.tiposDieta,
    queryFn: getTiposDieta,
    staleTime: Infinity,
  });
}

export function useTiemposComida() {
  return useQuery({
    queryKey: KEYS.tiemposComida,
    queryFn: getTiemposComida,
    staleTime: Infinity,
  });
}

export function useCategoriasPreparacion() {
  return useQuery({
    queryKey: KEYS.categoriasPrep,
    queryFn: getCategoriasPreparacion,
    staleTime: Infinity,
  });
}

export function usePlanes() {
  return useQuery({ queryKey: KEYS.planes, queryFn: getPlanes });
}

export function usePlan(id: number) {
  return useQuery({
    queryKey: KEYS.plan(id),
    queryFn: () => getPlan(id),
    enabled: !!id && id !== 999,
  });
}

export function useCrearPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: Omit<PlanMenu, "id" | "tipoDieta" | "estado">) =>
      createPlan(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.planes }),
  });
}

export function useActualizarPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<PlanMenu> }) =>
      updatePlan(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: KEYS.planes });
      qc.invalidateQueries({ queryKey: KEYS.plan(id) });
    },
  });
}

export function useEliminarPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deletePlan(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.planes }),
  });
}

export function useElementosByPlan(planId: number, semana?: number) {
  return useQuery({
    queryKey: KEYS.elementos(planId, semana),
    queryFn: () => getElementosByPlan(planId, semana),
    enabled: !!planId && planId !== 999,
  });
}

export function useCrearElemento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: Omit<ElementoMenu, "id">) => createElement(dto),
    onSuccess: (data, variables) => {
      const planId = data.planMenuId;
      const semana = data.numeroSemana ?? variables.numeroSemana;
      qc.invalidateQueries({ queryKey: ["menu", "elementos", planId, semana] });
    },
  });
}

export function useActualizarElemento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<ElementoMenu> }) =>
      updateElemento(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["menu", "elementos"] }),
  });
}

export function useEliminarElemento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteElemento(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["menu", "elementos"] }),
  });
}
