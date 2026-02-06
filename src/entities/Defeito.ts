import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Usuario } from './Usuario';
import { Projeto } from './Projeto';
import { Observacao } from './Observacao';

// Enum de prioridade definindo urgencia do bug no projeto
export enum PrioridadeDefeito {
  BAIXA = 'baixa',
  MEDIA = 'media',
  ALTA = 'alta',
  CRITICA = 'critica',
}

// Enum de situação definindo estado
export enum SituacaoDefeito {
  ABERTO = 'aberto',           //reportado
  EM_PROGRESSO = 'em_progresso', // Dev está corrigindo o bug
  RESOLVIDO = 'resolvido',      //dev diz que corrigiu
  FECHADO = 'fechado',          //Reporter confirmou que ta file papai
  REABERTO = 'reaberto',        // tester verificou se o bug ainda persiste
}

@Entity('defeitos')
export class Defeito {
  @PrimaryGeneratedColumn('increment')
  id!: number;

  @Column({ type: 'varchar', length: 200 })
  titulo!: string;

  @Column({ type: 'text', nullable: true })
  descricao!: string | null;

  @Column({
    type: 'enum',
    enum: PrioridadeDefeito,
    default: PrioridadeDefeito.MEDIA,
  })
  prioridade!: PrioridadeDefeito;

  @Column({
    type: 'enum',
    enum: SituacaoDefeito,
    default: SituacaoDefeito.ABERTO,
  })
  situacao!: SituacaoDefeito;

  //qual projeto pertence
  @Column()
  projetoId!: number;

  //Muitos defeitos pertencem a 1 projeto
  @ManyToOne(() => Projeto, (projeto) => projeto.defeitos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'projetoId' })
  projeto!: Projeto;

  //quem reportou esse bug
  @Column()
  relatorId!: string;

  //Relacionamento com o usuário que reportou
  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'relatorId' })
  relator!: Usuario;

  //quem esta sendp responsavel por corrigir, podendo tambem ser null
  @Column({ nullable: true })
  responsavelId!: string | null;

  //relacionamento com o developer 
  @ManyToOne(() => Usuario, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'responsavelId' })
  responsavel!: Usuario | null;

  //Um defeito tem muitas observações
  @OneToMany(() => Observacao, (obs) => obs.defeito)
  observacoes!: Observacao[];

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  atualizadoEm!: Date;
}