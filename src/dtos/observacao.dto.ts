import { IsNotEmpty, IsString } from 'class-validator';

export class CriarObservacaoDto {
  @IsString({ message: 'Conteudo deve ser uma string' })
  @IsNotEmpty({ message: 'Conteudo é obrigatorio' })
  conteudo!: string;
}