import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Usuario } from './Usuario';
import { Defeito } from './Defeito';

@Entity('observacoes')
export class Observacao {
  @PrimaryGeneratedColumn('increment')
  id!: number;

  @Column({ type: 'text' }) //conteúdo do comentario sendo obrigatorio
  conteudo!: string;

  //em qual bug este comentário foi feito
  @Column()
  defeitoId!: number;

  @ManyToOne(() => Defeito, (defeito) => defeito.observacoes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'defeitoId' })
  defeito!: Defeito;

  //quem escreveu o comentário
  @Column()
  autorId!: string;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'autorId' })
  autor!: Usuario;

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  atualizadoEm!: Date;
}