import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Alimento } from './alimento.entity';
import { UnidadMedida } from './unidad-medida.entity';

@Entity('alimento_um')
export class AlimentoUm {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'alimento_id', type: 'integer' })
  alimentoId: number;

  @ManyToOne(() => Alimento, (alimento) => alimento.alimentosUm, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'alimento_id' })
  alimento: Alimento;

  @Column({ name: 'um_id', type: 'integer' })
  umId: number;

  @ManyToOne(() => UnidadMedida, (um) => um.alimentosUm, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'um_id' })
  unidadMedida: UnidadMedida;

  @Column({ name: 'tipo_uso', type: 'varchar', length: 20 })
  tipoUso: 'RACION' | 'DIA' | 'COMPRA' | 'ADICIONAL';

  @Column({ type: 'decimal', precision: 12, scale: 4 })
  factor: number;

  @Column({
    name: 'nombre_porcion',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  nombrePorcion: string | null;
}
