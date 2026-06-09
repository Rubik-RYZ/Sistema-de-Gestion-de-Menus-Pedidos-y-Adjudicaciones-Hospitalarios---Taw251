import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPreparaciones,
  getPreparacion,
  createPreparacion,
  updatePreparacion,
  deletePreparacion,
  getCategoriasPreparacion,
} from '../api/preparaciones';

const QUERY_KEY = ['preparaciones'] as const;

export function usePreparaciones() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: getPreparaciones,
  });
}

export function usePreparacion(id: number) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: () => getPreparacion(id),
    enabled: !!id,
  });
}

export function useCrearPreparacion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createPreparacion,
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

export function useActualizarPreparacion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof updatePreparacion>[1] }) =>
      updatePreparacion(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

export function useEliminarPreparacion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deletePreparacion,
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

export function useCategoriasPreparacion() {
  return useQuery({
    queryKey: ['categorias-preparacion'],
    queryFn: getCategoriasPreparacion,
  });
}
