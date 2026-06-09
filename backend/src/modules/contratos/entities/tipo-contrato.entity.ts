import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { DiaEntregaTipoContrato } from './dia-entrega-tipo-contrato.entity';
import { Contrato } from './contrato.entity';

@Entity('tipo_contrato')
export class TipoContrato {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @OneToMany(() => DiaEntregaTipoContrato, (dia) => dia.tipoContrato)
  diasEntrega: DiaEntregaTipoContrato[];

  @OneToMany(() => Contrato, (contrato) => contrato.tipoContrato)
  contratos: Contrato[];
}
