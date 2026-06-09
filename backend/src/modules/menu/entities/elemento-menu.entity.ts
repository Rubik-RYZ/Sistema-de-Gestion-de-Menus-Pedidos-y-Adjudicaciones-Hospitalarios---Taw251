import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { PlanMenu } from './plan-menu.entity';
import { TiempoComida } from './tiempo-comida.entity';
import { CategoriaPreparacion } from './categoria-preparacion.entity';
import { ElementoMenuAlimento } from './elemento-menu-alimento.entity';

@Entity('elemento_menu')
export class ElementoMenu {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'plan_menu_id', type: 'integer' })
  planMenuId: number;

  @ManyToOne(() => PlanMenu, (p) => p.elementos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'plan_menu_id' })
  planMenu: PlanMenu;

  @Column({ name: 'numero_semana', type: 'smallint' })
  numeroSemana: number;

  @Column({ name: 'dia_semana', type: 'smallint' })
  diaSemana: number;

  @Column({ name: 'tiempo_comida_id', type: 'integer' })
  tiempoComidaId: number;

  @ManyToOne(() => TiempoComida, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'tiempo_comida_id' })
  tiempoComida: TiempoComida;

  @Column({ name: 'preparacion_id', type: 'integer', nullable: true })
  preparacionId: number | null;

  @Column({ name: 'nombre_preparacion', type: 'varchar', length: 255 })
  nombrePreparacion: string;

  @Column({ name: 'categoria_prep_id', type: 'integer', nullable: true })
  categoriaPrepId: number | null;

  @ManyToOne(() => CategoriaPreparacion, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'categoria_prep_id' })
  categoriaPrep: CategoriaPreparacion | null;

  @Column({ type: 'integer', default: 0 })
  comensales: number;

  @Column({ type: 'smallint', default: 1 })
  orden: number;

  @OneToMany(() => ElementoMenuAlimento, (ema) => ema.elementoMenu)
  ingredientes: ElementoMenuAlimento[];
}
