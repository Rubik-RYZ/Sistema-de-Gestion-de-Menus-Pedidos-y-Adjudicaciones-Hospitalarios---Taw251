import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  calcularPedidoDiario,
  calcularPedidoSemanal,
  getPedidosSemanales,
  getPedidoSemanal,
  createPedidoSemanal,
  updateEstadoPedidoSemanal,
} from "../api/pedidos";
export function usePedidoDiario(fecha: string) {
  return useQuery({
    queryKey: ["pedido-diario", fecha],
    queryFn: () => calcularPedidoDiario(fecha),
    enabled: !!fecha,
  });
}
export function useCalcularPedidoSemanal(
  semana: number,
  tipoContratoId: number,
) {
  return useQuery({
    queryKey: ["calcular-pedido-semanal", semana, tipoContratoId],
    queryFn: () => calcularPedidoSemanal(semana, tipoContratoId),
    enabled: !!semana && !!tipoContratoId,
  });
}
export function usePedidosSemanales() {
  return useQuery({
    queryKey: ["pedidos-semanales"],
    queryFn: getPedidosSemanales,
  });
}
export function usePedidoSemanal(id: number) {
  return useQuery({
    queryKey: ["pedido-semanal", id],
    queryFn: () => getPedidoSemanal(id),
    enabled: !!id,
  });
}
export function useCrearPedidoSemanal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createPedidoSemanal,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pedidos-semanales"] });
    },
  });
}
export function useActualizarEstadoPedidoSemanal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: string }) =>
      updateEstadoPedidoSemanal(id, estado),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["pedidos-semanales"] });
      qc.invalidateQueries({ queryKey: ["pedido-semanal", variables.id] });
    },
  });
}
