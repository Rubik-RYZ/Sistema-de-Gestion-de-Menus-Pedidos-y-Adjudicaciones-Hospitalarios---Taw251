import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Contrato } from './contrato.entity';
import { Alimento } from '../../alimentos/entities/alimento.entity';

@Entity('contrato_item')
export class ContratoItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'contrato_id' })
  contratoId: number;

  @Column({ name: 'alimento_id' })
  alimentoId: number;

  @Column({ name: 'cantidad_adjudicada', type: 'decimal', precision: 10, scale: 3 })
  cantidadAdjudicada: number;

  @Column({ name: 'precio_unitario_bs', type: 'decimal', precision: 10, scale: 2 })
  precioUnitarioBs: number;

  @Column({ name: 'saldo_arrastre', type: 'decimal', precision: 10, scale: 3, default: 0 })
  saldoArrastre: number;

  @ManyToOne(() => Contrato, (contrato) => contrato.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'contrato_id' })
  contrato: Contrato;

  @ManyToOne(() => Alimento)
  @JoinColumn({ name: 'alimento_id' })
  alimento: Alimento;
}
