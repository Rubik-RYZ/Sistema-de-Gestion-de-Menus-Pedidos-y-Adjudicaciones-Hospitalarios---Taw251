import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { PedidoSemanalDetalle } from './pedido-semanal-detalle.entity';
import { Contrato } from '../../contratos/entities/contrato.entity';
import { PlanMenu } from '../../menu/entities/plan-menu.entity';

@Entity('pedido_semanal')
export class PedidoSemanal {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'plan_menu_id' })
  planMenuId: number;

  @Column({ name: 'contrato_id' })
  contratoId: number;

  @Column({ name: 'numero_semana' })
  numeroSemana: number;

  @Column({ name: 'fecha_generacion', type: 'timestamp with time zone' })
  fechaGeneracion: Date;

  @Column({ type: 'varchar', length: 50, default: 'BORRADOR' })
  estado: string;

  @ManyToOne(() => PlanMenu)
  @JoinColumn({ name: 'plan_menu_id' })
  planMenu: PlanMenu;

  @ManyToOne(() => Contrato)
  @JoinColumn({ name: 'contrato_id' })
  contrato: Contrato;

  @OneToMany(() => PedidoSemanalDetalle, (detalle) => detalle.pedidoSemanal, {
    cascade: true,
  })
  detalles: PedidoSemanalDetalle[];
}
