import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

// Enum com os 4 perfis de usuário do sistema
//Enum com os 4 perfis de usuario do sistema e cada perfil tem permissões diferentes, que estão definidas nos middlewares.
export enum PapelUsuario {
  ADMIN = 'admin',
  DEVELOPER = 'developer',
  TESTER = 'tester',
  REPORTER = 'reporter',
}
//Nome da tabela no banco:
@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn('uuid') //Gerando ID único automaticamente
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  nome!: string;

  @Column({ type: 'varchar', length: 150, unique: true }) //Email tem que ser unico
  email!: string;


  //select: false vai ser quando esta coluna nunca é retornada em queries normais
  //Para acessa-la, precisa usar .addSelect('usuario.senhaHash') 
  //evita que vaze a API
  @Column({ type: 'varchar', select: false })
  senhaHash!: string;

  @Column({
    type: 'enum',
    enum: PapelUsuario,
    default: PapelUsuario.REPORTER, //Todo novo usuario começa sendo reporter
  })
  papel!: PapelUsuario;

  @CreateDateColumn() // Preenchido automaticamente sendo criado
  criadoEm!: Date;

  @UpdateDateColumn() // Atualizado automaticamente a cada save.
  atualizadoEm!: Date;
}