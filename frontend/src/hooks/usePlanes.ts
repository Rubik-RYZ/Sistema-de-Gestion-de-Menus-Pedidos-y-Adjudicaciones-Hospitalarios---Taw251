import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPlanes, getPlan, createPlan, updatePlan } from '../api/menu';
import type { PlanMenu } from '../types';
const QUERY_KEY = ['planes'] as const;
export function usePlanes() {
  return useQuery({ queryKey: QUERY_KEY, queryFn: getPlanes });
}
export function usePlan(id: number) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: () => getPlan(id),
    enabled: !!id,
  });
}
export function useCrearPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<PlanMenu, 'id'>) => createPlan(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
export function useActualizarPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<PlanMenu> }) =>
      updatePlan(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
