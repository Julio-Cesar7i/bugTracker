import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Defeito } from './Defeito';

@Entity('projetos')
export class Projeto {
  @PrimaryGeneratedColumn('increment') // ID em numero auto-increment
  id!: number;

  @Column({ type: 'varchar', length: 150 })
  nome!: string;

  @Column({ type: 'text', nullable: true }) //Descrição pode ser opcionaç
  descricao!: string | null;

 
  //Um projeto possui muitos bugs 'defeito.projeto' referencia o campo 'projeto' na entidade defeito.
  @OneToMany(() => Defeito, (defeito) => defeito.projeto)
  defeitos!: Defeito[];

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  atualizadoEm!: Date;
}



