import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Alimento } from './alimento.entity';

@Entity('categoria_alimento')
export class CategoriaAlimento {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  nombre: string;

  @OneToMany(() => Alimento, (alimento) => alimento.categoria)
  alimentos: Alimento[];
}
