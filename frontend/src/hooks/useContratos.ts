import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getContratos, getContrato, createContrato, updateContrato } from '../api/contratos';
import type { Contrato } from '../types';
const QUERY_KEY = ['contratos'] as const;
export function useContratos() {
  return useQuery({ queryKey: QUERY_KEY, queryFn: getContratos });
}
export function useContrato(id: number) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn:  () => getContrato(id),
    enabled:  !!id,
  });
}
export function useCrearContrato() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Contrato, 'id'>) => createContrato(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
export function useActualizarContrato() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Contrato> }) =>
      updateContrato(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
