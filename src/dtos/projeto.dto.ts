import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CriarProjetoDto {
  @IsString({ message: 'Nome deve ser uma string' })
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  nome!: string;

  @IsString({ message: 'Descrição deve ser uma string' })
  @IsOptional() //Pode criar projeto sem descrição.
  descricao?: string;
}


export class AtualizarProjetoDto {
  @IsString({ message: 'Nome deve ser uma string' })
  @IsOptional() //todos os campos são opcionais na atualização.
  nome?: string;

  @IsString({ message: 'Descrição deve ser uma string' })
  @IsOptional()
  descricao?: string;
}