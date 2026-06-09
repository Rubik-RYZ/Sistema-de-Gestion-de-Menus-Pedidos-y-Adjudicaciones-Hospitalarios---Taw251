import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ElementoMenu } from './elemento-menu.entity';

@Entity('elemento_menu_alimento')
export class ElementoMenuAlimento {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'elemento_menu_id', type: 'integer' })
  elementoMenuId: number;

  @ManyToOne(() => ElementoMenu, (e) => e.ingredientes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'elemento_menu_id' })
  elementoMenu: ElementoMenu;

  @Column({ name: 'alimento_id', type: 'integer' })
  alimentoId: number;

  @Column({ name: 'cantidad_porcion', type: 'decimal', precision: 12, scale: 4 })
  cantidadPorcion: number;

  @Column({ type: 'smallint', default: 1 })
  orden: number;
}
