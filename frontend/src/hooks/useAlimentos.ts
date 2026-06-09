import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAlimentos,
  getAlimento,
  createAlimento,
  updateAlimento,
  deleteAlimento,
} from "../api/catalogo";
import type { Alimento } from "../types";
const QUERY_KEY = ["alimentos"] as const;
export function useAlimentos() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: getAlimentos,
  });
}

export function useCategoriasAlimento() {
  return useQuery({
    queryKey: ["categorias-alimento"],
    queryFn: () =>
      import("../api/catalogo").then((m) => m.getCategoriasAlimento()),
  });
}

export function useUnidadesMedida() {
  return useQuery({
    queryKey: ["unidades-medida"],
    queryFn: () => import("../api/catalogo").then((m) => m.getUnidadesMedida()),
  });
}
export function useAlimento(id: number) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: () => getAlimento(id),
    enabled: !!id,
  });
}
export function useCrearAlimento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Alimento, "id">) => createAlimento(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
export function useActualizarAlimento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Alimento> }) =>
      updateAlimento(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
export function useEliminarAlimento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteAlimento(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
