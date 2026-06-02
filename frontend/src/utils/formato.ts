import type { Region, FactorCorreccionAlimento } from '../types';
export function redondearAlMultiplo(valor: number, multiplo: number): number {
  if (multiplo <= 0) return valor;
  return Math.ceil(valor / multiplo) * multiplo;
}
export function obtenerFactor(
  factores: FactorCorreccionAlimento[],
  region: Region
): number {
  return factores.find((f) => f.region === region)?.factor ?? 1;
}
export function calcularPromedioNacional(
  factores: FactorCorreccionAlimento[]
): number {
  const altiplano = factores.find((f) => f.region === 'ALTIPLANO')?.factor ?? 1;
  const valle     = factores.find((f) => f.region === 'VALLE')?.factor ?? 1;
  const llano     = factores.find((f) => f.region === 'LLANO')?.factor ?? 1;
  return parseFloat(((altiplano + valle + llano) / 3).toFixed(4));
}
export function formatearNumero(valor: number, decimales = 2): string {
  return valor.toLocaleString('es-BO', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });
}
export function formatearBs(valor: number): string {
  return `Bs. ${formatearNumero(valor)}`;
}
export function formatearFecha(isoDate: string): string {
  const fecha = new Date(isoDate + 'T00:00:00');
  return fecha.toLocaleDateString('es-BO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
export function nombreDiaSemana(dia: number): string {
  const dias = ['Sábado', 'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
  return dias[(dia - 1) % 7] ?? `Día ${dia}`;
}
export function calcularCantidadTotal(
  cantidadPorComensal: number,
  nComensales: number,
  factor: number
): number {
  return cantidadPorComensal * nComensales / factor;
}
export function convertirAUnidadCompra(
  cantidadRacion: number,
  gramosPorUnidadRacion: number,
  gramosPorUnidadCompra: number,
  multiplo: number
): number {
  const enGramos = cantidadRacion * gramosPorUnidadRacion;
  const enUnidades = enGramos / gramosPorUnidadCompra;
  return redondearAlMultiplo(enUnidades, multiplo);
}
export function colorEstadoPlan(estado: string): string {
  switch (estado) {
    case 'ACTIVO':    return 'bg-emerald-100 text-emerald-800';
    case 'BORRADOR':  return 'bg-amber-100 text-amber-800';
    case 'VENCIDO':   return 'bg-slate-200 text-slate-600';
    case 'ARCHIVADO': return 'bg-slate-100 text-slate-500';
    default:          return 'bg-slate-100 text-slate-600';
  }
}
export function colorEstadoPedido(estado: string): string {
  switch (estado) {
    case 'BORRADOR': return 'bg-amber-100 text-amber-800';
    case 'EMITIDO':  return 'bg-blue-100 text-blue-800';
    case 'CERRADO':  return 'bg-slate-200 text-slate-600';
    default:         return 'bg-slate-100 text-slate-600';
  }
}
export function colorEstadoContrato(estado: string): string {
  switch (estado) {
    case 'ACTIVO':   return 'bg-emerald-100 text-emerald-800';
    case 'VENCIDO':  return 'bg-red-100 text-red-700';
    case 'PROXIMO':  return 'bg-blue-100 text-blue-800';
    case 'BORRADOR': return 'bg-amber-100 text-amber-800';
    default:         return 'bg-slate-100 text-slate-600';
  }
}
export function colorTipoDieta(nombre: string): string {
  switch (nombre.toUpperCase()) {
    case 'BLANDA':        return 'bg-sky-100 text-sky-800';
    case 'CORRIENTE':     return 'bg-violet-100 text-violet-800';
    case 'LIQUIDA':       return 'bg-cyan-100 text-cyan-800';
    case 'HIPOGRASA':     return 'bg-orange-100 text-orange-800';
    case 'HIPOSODICA':    return 'bg-pink-100 text-pink-800';
    case 'DIABETICO':     return 'bg-rose-100 text-rose-800';
    case 'ULCERA':        return 'bg-yellow-100 text-yellow-800';
    case 'RICA_EN_HIERRO':return 'bg-red-100 text-red-800';
    default:              return 'bg-slate-100 text-slate-700';
  }
}
