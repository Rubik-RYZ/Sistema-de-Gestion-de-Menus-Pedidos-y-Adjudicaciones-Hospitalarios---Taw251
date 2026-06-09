import { Column, Entity, ManyToOne, JoinColumn, PrimaryColumn } from 'typeorm';
import { Preparacion } from './preparacion.entity';
import { Alimento } from '../../alimentos/entities/alimento.entity';

@Entity('preparacion_alimento')
export class PreparacionAlimento {
  @PrimaryColumn({ name: 'preparacion_id' })
  preparacionId: number;

  @PrimaryColumn({ name: 'alimento_id' })
  alimentoId: number;

  @ManyToOne(() => Preparacion, (prep) => prep.ingredientes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'preparacion_id' })
  preparacion: Preparacion;

  @ManyToOne(() => Alimento, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'alimento_id' })
  alimento: Alimento;

  @Column({
    name: 'cantidad_porcion_default',
    type: 'decimal',
    precision: 10,
    scale: 4,
    nullable: true,
  })
  cantidadPorcionDefault: number | null;

  @Column({ type: 'smallint', default: 1 })
  orden: number;
}
