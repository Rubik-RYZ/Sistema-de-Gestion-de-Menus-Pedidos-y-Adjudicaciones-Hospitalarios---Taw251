import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { PedidoSemanal } from './entities/pedido-semanal.entity';
import { PedidoSemanalDetalle } from './entities/pedido-semanal-detalle.entity';
import { ContratoItem } from '../contratos/entities/contrato-item.entity';

@Injectable()
export class PedidosService {
  constructor(
    @InjectRepository(PedidoSemanal)
    private readonly pedidoSemanalRepo: Repository<PedidoSemanal>,
    @InjectRepository(PedidoSemanalDetalle)
    private readonly pedidoSemanalDetalleRepo: Repository<PedidoSemanalDetalle>,
    @InjectEntityManager() private readonly entityManager: EntityManager,
  ) {}

  // ─── PEDIDO DIARIO DINÁMICO ──────────────────────────────────────────────────

  async calcularDiario(fechaStr: string) {
    const rawSql = `
      WITH plan_activo AS (
        SELECT 
          id, 
          n_semanas, 
          recurrencia, 
          fecha_inicio,
          fecha_inicio + (n_semanas * recurrencia * interval '7 days') - interval '1 day' AS fecha_fin_calculada
        FROM plan_menu 
        WHERE activo = true 
        ORDER BY fecha_inicio DESC
        LIMIT 1
      ),
      params_fecha AS (
        SELECT 
          EXTRACT(ISODOW FROM $1::date)::integer AS dia_semana,
          (
            FLOOR( ($1::date - pa.fecha_inicio) / 7.0 ) :: integer
            % (pa.recurrencia * pa.n_semanas)
          ) + 1 AS numero_semana
        FROM plan_activo pa
      ),
      alimento_dia AS (
        SELECT alimento_id, factor, um_id
        FROM alimento_um
        WHERE tipo_uso = 'DIA'
      ),
      contrato_activo AS (
        SELECT id FROM contrato 
        WHERE fecha_inicio <= $1::date AND fecha_fin >= $1::date
        LIMIT 1
      )
      SELECT 
        tc.nombre AS "tiempoComida",
        tc.orden AS "tiempoOrden",
        em.comensales AS "comensales",
        em.nombre_preparacion AS "preparacion",
        a.nombre AS "alimentoNombre",
        um.simbolo AS "unidad",
        (ema.cantidad_porcion * em.comensales) / COALESCE(ad.factor, 1) AS "cantidad",
        ((ema.cantidad_porcion * em.comensales) / COALESCE(ad.factor, 1)) * COALESCE(ci.precio_unitario_bs, 0) AS "costoEstimado"
      FROM plan_activo pa
      CROSS JOIN params_fecha pf
      JOIN elemento_menu em ON em.plan_menu_id = pa.id 
        AND em.dia_semana = pf.dia_semana 
        AND em.numero_semana = pf.numero_semana
      JOIN tiempo_comida tc ON tc.id = em.tiempo_comida_id
      JOIN elemento_menu_alimento ema ON ema.elemento_menu_id = em.id
      JOIN alimento a ON a.id = ema.alimento_id
      LEFT JOIN alimento_dia ad ON ad.alimento_id = a.id
      LEFT JOIN unidad_medida um ON um.id = ad.um_id
      LEFT JOIN contrato_activo ca ON true
      LEFT JOIN contrato_item ci ON ci.alimento_id = a.id AND ci.contrato_id = ca.id
      WHERE $1::date BETWEEN pa.fecha_inicio AND pa.fecha_fin_calculada
      ORDER BY tc.orden ASC, em.orden ASC
    `;

    const resultados = await this.entityManager.query(rawSql, [fechaStr]);
    const agrupado: {
      tiempoComida: string;
      comensales: number;
      preparacion: string;
      alimentos: {
        nombre: string;
        unidad: string;
        cantidad: number;
        costoEstimado: number;
      }[];
    }[] = [];

    for (const row of resultados) {
      let tcGroup = agrupado.find(
        (g) =>
          g.tiempoComida === row.tiempoComida &&
          g.preparacion === row.preparacion,
      );
      if (!tcGroup) {
        tcGroup = {
          tiempoComida: row.tiempoComida,
          comensales: parseInt(row.comensales),
          preparacion: row.preparacion,
          alimentos: [],
        };
        agrupado.push(tcGroup);
      }
      tcGroup.alimentos.push({
        nombre: row.alimentoNombre,
        unidad: row.unidad || 'U',
        cantidad: parseFloat(row.cantidad),
        costoEstimado: parseFloat(row.costoEstimado),
      });
    }
    return agrupado;
  }

  // ─── PEDIDOS SEMANALES ───────────────────────────────────────────────────────

  async findAllPedidosSemanales() {
    return this.pedidoSemanalRepo.find({
      relations: { contrato: { tipoContrato: true } },
      order: { fechaGeneracion: 'DESC' },
    });
  }

  async findPedidoSemanal(id: number) {
    const pedido = await this.pedidoSemanalRepo.findOne({
      where: { id },
      relations: {
        contrato: true,
        detalles: {
          contratoItem: { alimento: { alimentosUm: { unidadMedida: true } } },
        },
      },
    });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    return pedido;
  }

  async createPedidoSemanal(data: any) {
    const queryRunner = this.entityManager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Crear el pedido
      const pedido = queryRunner.manager.create(PedidoSemanal, {
        planMenuId: data.planMenuId,
        contratoId: data.contratoId,
        numeroSemana: data.numeroSemana,
        fechaGeneracion: new Date(),
        estado: data.estado || 'BORRADOR',
      });
      const saved = await queryRunner.manager.save(pedido);

      if (data.detalles && data.detalles.length > 0) {
        // Crear detalles
        const detalles = data.detalles.map((d: any) =>
          queryRunner.manager.create(PedidoSemanalDetalle, {
            pedidoSemanalId: saved.id,
            contratoItemId: d.contratoItemId,
            diaEntrega: d.diaEntrega,
            cantidadSolicitada: d.cantidadSolicitada,
          }),
        );
        await queryRunner.manager.save(detalles);

        // Si el estado es EMITIDO, descontar saldos
        if (data.estado === 'EMITIDO') {
          for (const detalle of detalles) {
            const contratoItem = await queryRunner.manager.findOne(
              ContratoItem,
              {
                where: { id: detalle.contratoItemId },
              },
            );
            if (contratoItem) {
              const nuevoSaldo =
                contratoItem.saldoArrastre - detalle.cantidadSolicitada;
              if (nuevoSaldo < 0) {
                throw new Error(
                  `Saldo insuficiente para el alimento con contratoItemId ${detalle.contratoItemId}`,
                );
              }
              await queryRunner.manager.update(
                ContratoItem,
                detalle.contratoItemId,
                {
                  saldoArrastre: nuevoSaldo,
                },
              );
            }
          }
        }
      }

      await queryRunner.commitTransaction();
      return this.findPedidoSemanal(saved.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async updateEstadoPedidoSemanal(id: number, estado: string) {
    // Obtener el pedido actual antes de actualizar (para saber el estado anterior)
    const pedidoActual = await this.pedidoSemanalRepo.findOne({
      where: { id },
    });
    if (!pedidoActual) throw new NotFoundException('Pedido no encontrado');

    // Si ya está emitido y se intenta emitir de nuevo, no hacer nada
    if (pedidoActual.estado === 'EMITIDO' && estado === 'EMITIDO') {
      return this.findPedidoSemanal(id);
    }

    // Si el nuevo estado es EMITIDO y el actual no lo era, descontar saldos
    if (estado === 'EMITIDO' && pedidoActual.estado !== 'EMITIDO') {
      // Obtener los detalles del pedido con sus contrato_item
      const detalles = await this.pedidoSemanalDetalleRepo.find({
        where: { pedidoSemanalId: id },
      });

      if (detalles.length > 0) {
        // Usar queryRunner para transacción
        const queryRunner = this.entityManager.connection.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
          for (const detalle of detalles) {
            const contratoItem = await queryRunner.manager.findOne(
              ContratoItem,
              {
                where: { id: detalle.contratoItemId },
              },
            );
            if (contratoItem) {
              const nuevoSaldo =
                contratoItem.saldoArrastre - detalle.cantidadSolicitada;
              if (nuevoSaldo < 0) {
                throw new Error(
                  `Saldo insuficiente para el alimento ${contratoItem.alimentoId}`,
                );
              }
              await queryRunner.manager.update(
                ContratoItem,
                detalle.contratoItemId,
                {
                  saldoArrastre: nuevoSaldo,
                },
              );
            }
          }
          await queryRunner.commitTransaction();
        } catch (error) {
          await queryRunner.rollbackTransaction();
          throw error;
        } finally {
          await queryRunner.release();
        }
      }
    }

    // Actualizar el estado
    await this.pedidoSemanalRepo.update(id, { estado });
    return this.findPedidoSemanal(id);
  }

  //  CALCULAR PEDIDO SEMANAL DINÁMICO
  async calcularSemanal(semana: number, tipoContratoId: number) {
    // 1. Obtener plan activo
    const planes = await this.entityManager.query(
      `SELECT id FROM plan_menu WHERE activo = true ORDER BY fecha_inicio DESC LIMIT 1`,
    );
    const planId = planes[0]?.id;

    // 2. Obtener contrato activo para el tipo de contrato
    const contratos = await this.entityManager.query(
      `SELECT id, nombre_proveedor AS "nombreProveedor" FROM contrato WHERE tipo_contrato_id = $1 ORDER BY fecha_inicio DESC LIMIT 1`,
      [tipoContratoId],
    );
    const contrato = contratos[0];
    if (!contrato) {
      return []; // No hay contrato activo
    }

    // 3. Obtener días de entrega
    const diasEntregaRows = await this.entityManager.query(
      `SELECT dia_semana AS "diaSemana" FROM dia_entrega_tipo_contrato WHERE tipo_contrato_id = $1 ORDER BY dia_semana ASC`,
      [tipoContratoId],
    );
    const diasEntrega: number[] = diasEntregaRows.map((r: any) => r.diaSemana);
    if (diasEntrega.length === 0) {
      return []; // No hay días de entrega configurados
    }

    // 4. Obtener items del contrato con factores de compra
    const contractItems = await this.entityManager.query(
      `SELECT 
        ci.alimento_id AS "alimentoId",
        ci.id AS "contratoItemId",
        ci.saldo_arrastre AS "saldoDisponibleContrato",
        ci.precio_unitario_bs AS "precioUnitarioBs",
        a.nombre AS "nombreAlimento",
        um.simbolo AS "unidadCompraStr",
        COALESCE(au.factor, 1) AS "factorCompra"
      FROM contrato_item ci
      JOIN alimento a ON a.id = ci.alimento_id
      LEFT JOIN alimento_um au ON au.alimento_id = a.id AND au.tipo_uso = 'COMPRA'
      LEFT JOIN unidad_medida um ON um.id = au.um_id
      WHERE ci.contrato_id = $1`,
      [contrato.id],
    );

    // Si no hay plan activo, devolvemos los items con cantidades vacías
    if (!planId) {
      return contractItems.map((item: any) => ({
        id: `ped-${item.alimentoId}`,
        idAlimento: item.alimentoId,
        contratoItemId: item.contratoItemId,
        nombreAlimento: item.nombreAlimento,
        unidadCompraStr: item.unidadCompraStr || 'U',
        saldoDisponibleContrato: parseFloat(item.saldoDisponibleContrato),
        precioUnitarioBs: parseFloat(item.precioUnitarioBs),
        cantidadesPorDia: {},
        totalSolicitado: 0,
        totalRecepcionado: null,
      }));
    }

    // 5. Obtener requerimientos diarios para esta semana
    const reqs = await this.entityManager.query(
      `SELECT 
        ema.alimento_id AS "alimentoId",
        em.dia_semana AS "diaSemana",
        SUM(ema.cantidad_porcion * em.comensales) AS "reqTotal"
      FROM elemento_menu em
      JOIN elemento_menu_alimento ema ON ema.elemento_menu_id = em.id
      WHERE em.plan_menu_id = $1 AND em.numero_semana = $2
      GROUP BY ema.alimento_id, em.dia_semana`,
      [planId, semana],
    );

    // Función auxiliar para determinar qué día de entrega cubre un determinado día de la semana
    const obtenerDiaEntregaCobertura = (diaSemana: number): number => {
      // Buscar el mayor día de entrega que sea <= diaSemana
      const diaId = [...diasEntrega].reverse().find((d) => d <= diaSemana);
      if (diaId !== undefined) return diaId;
      // Caso wrap-around: si no hay ninguno <= diaSemana, le corresponde el último día de entrega
      return diasEntrega[diasEntrega.length - 1];
    };

    // 6. Agrupar requerimientos diarios por alimento y por día de entrega
    const reqsAgrupados: Record<number, Record<number, number>> = {};
    for (const r of reqs) {
      const alimId = r.alimentoId;
      const diaSem = r.diaSemana;
      const reqCant = parseFloat(r.reqTotal);

      const diaEnt = obtenerDiaEntregaCobertura(diaSem);
      if (!reqsAgrupados[alimId]) {
        reqsAgrupados[alimId] = {};
      }
      reqsAgrupados[alimId][diaEnt] =
        (reqsAgrupados[alimId][diaEnt] || 0) + reqCant;
    }

    // 7. Mapear cada contratoItem con sus cantidades sugeridas
    const resultado = contractItems.map((item: any) => {
      const alimId = item.alimentoId;
      const factor = parseFloat(item.factorCompra) || 1;
      const sugPorDia: Record<number, number> = {};
      let totalSolicitado = 0;

      // Para cada día de entrega, calculamos la cantidad sugerida en unidad de compra
      diasEntrega.forEach((dia) => {
        const reqGramos = reqsAgrupados[alimId]?.[dia] || 0;
        const reqCompra = parseFloat((reqGramos / factor).toFixed(2));
        if (reqCompra > 0) {
          sugPorDia[dia] = reqCompra;
          totalSolicitado += reqCompra;
        }
      });

      return {
        id: `ped-${alimId}`,
        idAlimento: alimId,
        contratoItemId: item.contratoItemId,
        nombreAlimento: item.nombreAlimento,
        unidadCompraStr: item.unidadCompraStr || 'U',
        saldoDisponibleContrato: parseFloat(item.saldoDisponibleContrato),
        precioUnitarioBs: parseFloat(item.precioUnitarioBs),
        cantidadesPorDia: sugPorDia,
        totalSolicitado: parseFloat(totalSolicitado.toFixed(2)),
        totalRecepcionado: null,
      };
    });

    return {
      planMenuId: planId || null,
      contratoId: contrato ? contrato.id : null,
      filas: resultado,
    };
  }
}
