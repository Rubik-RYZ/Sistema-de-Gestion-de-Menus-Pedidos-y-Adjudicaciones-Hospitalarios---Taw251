import { Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { CalcularPlanificacionDto } from './dto/calcular-planificacion.dto';

@Injectable()
export class PlanificacionService {
  constructor(
    @InjectEntityManager() private readonly entityManager: EntityManager,
  ) {}

  async calcular(dto: CalcularPlanificacionDto) {
    const { idCategoria, mesesProgramados } = dto;
    const semanasPorMes = 4.33;

    const sql = `
      WITH plan_activo AS (
        SELECT id, n_semanas FROM plan_menu WHERE activo = true LIMIT 1
      ),
      factores_visualizacion AS (
        SELECT 
          au.alimento_id,
          au.factor AS factor_dia,
          um.simbolo AS unidad_dia
        FROM alimento_um au
        JOIN unidad_medida um ON um.id = au.um_id
        WHERE au.tipo_uso = 'DIA'
      ),
      factores_compra AS (
        SELECT 
          au.alimento_id,
          au.factor AS factor_compra,
          um.simbolo AS unidad_compra
        FROM alimento_um au
        JOIN unidad_medida um ON um.id = au.um_id
        WHERE au.tipo_uso = 'COMPRA'
      ),
      consumo_menu AS (
        SELECT 
          ema.alimento_id,
          SUM(ema.cantidad_porcion * em.comensales) AS suma_porcion_gramos
        FROM elemento_menu_alimento ema
        JOIN elemento_menu em ON em.id = ema.elemento_menu_id
        JOIN plan_activo pa ON em.plan_menu_id = pa.id
        GROUP BY ema.alimento_id
      )
      SELECT 
        a.id AS alimento_id,
        a.nombre AS nombre_alimento,
        COALESCE(ci.saldo_arrastre, 0) AS saldo_compra,
        fc.unidad_compra,
        fc.factor_compra,
        fv.factor_dia,
        fv.unidad_dia,
        (COALESCE(cm.suma_porcion_gramos, 0) / COALESCE(pa.n_semanas, 1) / fv.factor_dia) AS promedio_semanal_menu_dia,
        (COALESCE(cm.suma_porcion_gramos, 0) / COALESCE(pa.n_semanas, 1) / fv.factor_dia) * ($2::numeric * $3::numeric) AS consumo_total_n_meses_dia,
        COALESCE(ci.precio_unitario_bs, 0) AS precio_unitario
      FROM alimento a
      CROSS JOIN plan_activo pa
      LEFT JOIN factores_visualizacion fv ON fv.alimento_id = a.id
      LEFT JOIN factores_compra fc ON fc.alimento_id = a.id
      LEFT JOIN consumo_menu cm ON cm.alimento_id = a.id
      LEFT JOIN LATERAL (
        SELECT ci.saldo_arrastre, ci.precio_unitario_bs
        FROM contrato_item ci
        JOIN contrato c ON c.id = ci.contrato_id
        WHERE ci.alimento_id = a.id
          AND c.fecha_inicio <= CURRENT_DATE
          AND c.fecha_fin >= CURRENT_DATE
        ORDER BY c.fecha_inicio DESC
        LIMIT 1
      ) ci ON true
      WHERE a.categoria_id = $1 AND a.activo = true
    `;

    const resultados = await this.entityManager.query(sql, [
      idCategoria,
      mesesProgramados,
      semanasPorMes,
    ]);

    return resultados.map((row) => {
      const saldoCompra = parseFloat(row.saldo_compra);
      const factorCompra = parseFloat(row.factor_compra) || 1;
      const factorDia = parseFloat(row.factor_dia) || 1;
      const consumoDia = parseFloat(row.consumo_total_n_meses_dia);
      const promedioDia = parseFloat(row.promedio_semanal_menu_dia);
      const precio = parseFloat(row.precio_unitario);

      // Conversión a día
      const saldoDia = saldoCompra * (factorCompra / factorDia);
      const consumoCompra = consumoDia * (factorDia / factorCompra);
      const cantidadAdjudicarCompra = Math.max(0, consumoCompra - saldoCompra);
      const cantidadAdjudicarDia = Math.max(0, consumoDia - saldoDia);
      const costoEstimado = cantidadAdjudicarCompra * precio;
      const saldoProyectadoCompra = saldoCompra - consumoCompra;

      return {
        alimento_id: row.alimento_id,
        nombre_alimento: row.nombre_alimento,
        unidad_compra: row.unidad_compra || '?',
        unidad_dia: row.unidad_dia || '?',
        saldo_disponible_compra: saldoCompra,
        saldo_proyectado_compra: saldoProyectadoCompra,
        saldo_disponible_dia: saldoDia,
        promedio_semanal_menu_dia: promedioDia,
        meses_programados: mesesProgramados,
        consumo_total_n_meses_dia: consumoDia,
        cantidad_adjudicar_compra: cantidadAdjudicarCompra,
        cantidad_adjudicar_dia: cantidadAdjudicarDia,
        costo_estimado: costoEstimado,
        requiere_adjudicacion: cantidadAdjudicarCompra > 0,
      };
    });
  }
}
