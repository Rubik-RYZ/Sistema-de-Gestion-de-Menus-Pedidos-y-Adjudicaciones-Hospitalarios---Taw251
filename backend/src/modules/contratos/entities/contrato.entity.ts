import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { TipoContrato } from './tipo-contrato.entity';
import { ContratoItem } from './contrato-item.entity';

@Entity('contrato')
export class Contrato {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'tipo_contrato_id' })
  tipoContratoId: number;

  @Column({ name: 'nombre_proveedor', type: 'varchar', length: 200 })
  nombreProveedor: string;

  @Column({ name: 'fecha_inicio', type: 'date' })
  fechaInicio: Date;

  @Column({ name: 'fecha_fin', type: 'date' })
  fechaFin: Date;

  @ManyToOne(() => TipoContrato, (tc) => tc.contratos)
  @JoinColumn({ name: 'tipo_contrato_id' })
  tipoContrato: TipoContrato;

  @OneToMany(() => ContratoItem, (item) => item.contrato, { cascade: true })
  items: ContratoItem[];
}
