import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('tiempo_comida')
export class TiempoComida {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  nombre: string;

  @Column({ type: 'smallint' })
  orden: number;
}
