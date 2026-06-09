import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('categoria_preparacion')
export class CategoriaPreparacion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  nombre: string;
}
