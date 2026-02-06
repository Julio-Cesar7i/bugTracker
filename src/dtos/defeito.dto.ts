import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { PrioridadeDefeito, SituacaoDefeito } from '../entities/Defeito';

export class CriarDefeitoDto {
  @IsString({ message: 'Título tem que ser uma string' })
  @IsNotEmpty({ message: 'Titulo é obrigatorio' })
  titulo!: string;

  @IsString({ message: ' Descrição deve ser uma string' })
  @IsOptional()
  descricao?: string;

  @IsEnum(PrioridadeDefeito, {
    message: 'prioridade do bug: baixa, media, alta ou critica',
  })
  @IsOptional() //Se não informar, usa o default.
  prioridade?: PrioridadeDefeito;

  @IsNumber({}, { message: 'ID do projeto deve ser um numero' })
  @IsNotEmpty({ message: 'ID do projeto é obrigatorio' })
  projetoId!: number;
}

export class AtualizarDefeitoDto {
  @IsString()
  @IsOptional()
  titulo?: string;

  @IsString()
  @IsOptional()
  descricao?: string;

  @IsEnum(PrioridadeDefeito, {
    message: 'Prioridade do bug deve ser: baixa, media, alta ou critica',
  })
  @IsOptional()
  prioridade?: PrioridadeDefeito;

  @IsEnum(SituacaoDefeito, {
    message: 'Situação deve ser: aberto, em_progresso, resolvido, fechado ou reaberto',
  })
  @IsOptional()
  situacao?: SituacaoDefeito;
}

export class AtribuirDefeitoDto {
  @IsString({ message: 'ID do responsável deve ser uma string' })
  @IsNotEmpty({ message: 'ID do responsável é obrigatorio' })
  responsavelId!: string;
}