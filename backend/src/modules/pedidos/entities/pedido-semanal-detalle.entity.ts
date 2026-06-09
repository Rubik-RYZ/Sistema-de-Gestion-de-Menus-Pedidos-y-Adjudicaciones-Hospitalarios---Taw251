import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { PedidoSemanal } from './pedido-semanal.entity';
import { ContratoItem } from '../../contratos/entities/contrato-item.entity';

@Entity('pedido_semanal_detalle')
export class PedidoSemanalDetalle {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'pedido_semanal_id' })
  pedidoSemanalId: number;

  @Column({ name: 'contrato_item_id' })
  contratoItemId: number;

  @Column({ name: 'dia_entrega' })
  diaEntrega: number;

  @Column({ name: 'cantidad_solicitada', type: 'decimal', precision: 10, scale: 3 })
  cantidadSolicitada: number;

  @ManyToOne(() => PedidoSemanal, (pedido) => pedido.detalles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pedido_semanal_id' })
  pedidoSemanal: PedidoSemanal;

  @ManyToOne(() => ContratoItem)
  @JoinColumn({ name: 'contrato_item_id' })
  contratoItem: ContratoItem;
}
