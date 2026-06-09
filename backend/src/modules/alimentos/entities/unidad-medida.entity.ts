import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { AlimentoUm } from './alimento-um.entity';

@Entity('unidad_medida')
export class UnidadMedida {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  nombre: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  simbolo: string;

  @OneToMany(() => AlimentoUm, (alimentoUm) => alimentoUm.unidadMedida)
  alimentosUm: AlimentoUm[];
}
