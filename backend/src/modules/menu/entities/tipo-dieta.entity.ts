import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('tipo_dieta')
export class TipoDieta {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;
}
