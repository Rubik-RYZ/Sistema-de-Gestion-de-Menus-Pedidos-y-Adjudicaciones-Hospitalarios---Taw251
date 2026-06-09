import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Preparacion } from './preparacion.entity';

@Entity('categoria_preparacion')
export class CategoriaPreparacion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  nombre: string;

  @OneToMany(() => Preparacion, (prep) => prep.categoria)
  preparaciones: Preparacion[];
}
