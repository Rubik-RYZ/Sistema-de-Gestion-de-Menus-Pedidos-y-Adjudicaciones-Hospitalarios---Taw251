import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { CategoriaPreparacion } from './categoria-preparacion.entity';
import { PreparacionAlimento } from './preparacion-alimento.entity';

@Entity('preparacion')
export class Preparacion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  nombre: string;

  @Column({ name: 'categoria_prep_id', type: 'integer', nullable: true })
  categoriaPrepId: number | null;

  @ManyToOne(() => CategoriaPreparacion, (cat) => cat.preparaciones, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'categoria_prep_id' })
  categoria: CategoriaPreparacion;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => PreparacionAlimento, (pa) => pa.preparacion, {
    cascade: true,
  })
  ingredientes: PreparacionAlimento[];
}
