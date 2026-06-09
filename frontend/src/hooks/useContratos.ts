import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getContratos,
  getContrato,
  getTiposContrato,
  getContratosActivos,
  createContrato,
  type TipoContrato,
  type Contrato,
} from '../api/contratos';

const QUERY_KEY = ['contratos'] as const;

export function useContratos() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: getContratos,
    select: (data): Contrato[] => (Array.isArray(data) ? data : []),
  });
}

export function useContrato(id: number) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: () => getContrato(id),
    enabled: !!id,
  });
}

export function useTiposContrato() {
  return useQuery({
    queryKey: ['tipos-contrato'],
    queryFn: getTiposContrato,
    select: (data): TipoContrato[] => (Array.isArray(data) ? data : []),
  });
}

export function useContratosActivos(fecha?: string) {
  return useQuery({
    queryKey: ['contratos-activos', fecha],
    queryFn: () => getContratosActivos(fecha),
    select: (data): Contrato[] => (Array.isArray(data) ? data : []),
  });
}

export function useCrearContrato() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createContrato,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      qc.invalidateQueries({ queryKey: ['contratos-activos'] });
    },
  });
}
