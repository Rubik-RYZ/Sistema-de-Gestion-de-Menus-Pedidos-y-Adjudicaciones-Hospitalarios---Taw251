import { Entity, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { TipoContrato } from './tipo-contrato.entity';

@Entity('dia_entrega_tipo_contrato')
export class DiaEntregaTipoContrato {
  @PrimaryColumn({ name: 'tipo_contrato_id' })
  tipoContratoId: number;

  @PrimaryColumn({ name: 'dia_semana' })
  diaSemana: number;

  @ManyToOne(() => TipoContrato, (tc) => tc.diasEntrega)
  @JoinColumn({ name: 'tipo_contrato_id' })
  tipoContrato: TipoContrato;
}
