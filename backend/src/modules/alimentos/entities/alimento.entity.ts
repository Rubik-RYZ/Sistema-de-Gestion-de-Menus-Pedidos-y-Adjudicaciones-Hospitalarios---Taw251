import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { CategoriaAlimento } from './categoria-alimento.entity';
import { AlimentoUm } from './alimento-um.entity';

@Entity('alimento')
export class Alimento {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 20, unique: true })
  codigo: string;

  @Column({ type: 'varchar', length: 255 })
  nombre: string;

  @Column({ name: 'categoria_id', type: 'integer', nullable: true })
  categoriaId: number | null;

  @ManyToOne(() => CategoriaAlimento, (categoria) => categoria.alimentos, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'categoria_id' })
  categoria: CategoriaAlimento;

  @Column({
    name: 'costo_vigente_bs',
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
  })
  costoVigenteBs: number | null;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => AlimentoUm, (alimentoUm) => alimentoUm.alimento, {
    cascade: true,
  })
  alimentosUm: AlimentoUm[];
}
