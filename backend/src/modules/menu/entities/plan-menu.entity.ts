import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { TipoDieta } from './tipo-dieta.entity';
import { ElementoMenu } from './elemento-menu.entity';

@Entity('plan_menu')
export class PlanMenu {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  nombre: string;

  @Column({ name: 'tipo_dieta_id', type: 'integer' })
  tipoDietaId: number;

  @ManyToOne(() => TipoDieta, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'tipo_dieta_id' })
  tipoDieta: TipoDieta;

  @Column({ name: 'fecha_inicio', type: 'date' })
  fechaInicio: string;

  @Column({ name: 'n_semanas', type: 'smallint', default: 4 })
  nSemanas: number;

  @Column({ type: 'smallint', default: 1 })
  recurrencia: number;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => ElementoMenu, (e) => e.planMenu)
  elementos: ElementoMenu[];
}
