import { Response } from 'express';
import { AppDataSource } from '../config/database';
import { Defeito, SituacaoDefeito } from '../entities/Defeito';
import { Projeto } from '../entities/Projeto';
import { Usuario, PapelUsuario } from '../entities/Usuario';
import { RequisicaoAutenticada } from '../middlewares/verificarAutenticacao';

const repositorioDefeitos = () => AppDataSource.getRepository(Defeito);
const repositorioProjetos = () => AppDataSource.getRepository(Projeto);
const repositorioUsuarios = () => AppDataSource.getRepository(Usuario);

//POST: Criar bug
export const criar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const { titulo, descricao, prioridade, projetoId } = req.body;

    const projeto = await repositorioProjetos().findOne({ where: { id: projetoId } });
    if (!projeto) {
      res.status(404).json({ erro: 'Projeto não encontrado' });
      return;
    }

    const defeito = repositorioDefeitos().create({
      titulo,
      descricao,
      prioridade,
      projetoId,
      relatorId: req.usuario!.id,
    });

    const defeitoSalvo = await repositorioDefeitos().save(defeito);

    const defeitoCompleto = await repositorioDefeitos().findOne({
      where: { id: defeitoSalvo.id },
      relations: ['projeto', 'relator', 'responsavel'],
    });

    res.status(201).json({
      mensagem: 'Defeito criado com sucesso',
      dados: defeitoCompleto,
    });
  } catch (erro) {
    console.error('Erro ao criar defeito:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//GET: Listar bugs com filtros
export const listar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const { situacao, prioridade, projetoId, responsavelId } = req.query;

    const queryBuilder = repositorioDefeitos()
      .createQueryBuilder('defeito')
      .leftJoinAndSelect('defeito.projeto', 'projeto')
      .leftJoinAndSelect('defeito.relator', 'relator')
      .leftJoinAndSelect('defeito.responsavel', 'responsavel');

    if (situacao) {
      queryBuilder.andWhere('defeito.situacao = :situacao', { situacao });
    }
    if (prioridade) {
      queryBuilder.andWhere('defeito.prioridade = :prioridade', { prioridade });
    }
    if (projetoId) {
      queryBuilder.andWhere('defeito.projetoId = :projetoId', { projetoId: parseInt(projetoId as string) });
    }
    if (responsavelId) {
      queryBuilder.andWhere('defeito.responsavelId = :responsavelId', { responsavelId });
    }

    queryBuilder.orderBy('defeito.criadoEm', 'DESC');

    const defeitos = await queryBuilder.getMany();

    res.status(200).json({
      mensagem: 'Defeitos listados com sucesso',
      dados: defeitos,
    });
  } catch (erro) {
    console.error('Erro ao listar defeitos:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//GET: ver bug por ID
export const buscarPorId = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const defeito = await repositorioDefeitos().findOne({
      where: { id: parseInt(req.params.id) },
      relations: ['projeto', 'relator', 'responsavel', 'observacoes', 'observacoes.autor'],
    });

    if (!defeito) {
      res.status(404).json({ erro: 'Defeito não encontrado' });
      return;
    }

    res.status(200).json({
      mensagem: 'Defeito encontrado',
      dados: defeito,
    });
  } catch (erro) {
    console.error('Erro ao buscar defeito:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//PUT atualizar bug (regras por role)
export const atualizar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const defeito = await repositorioDefeitos().findOne({
      where: { id: parseInt(req.params.id) },
      relations: ['relator', 'responsavel'],
    });

    if (!defeito) {
      res.status(404).json({ erro: 'Defeito não encontrado' });
      return;
    }

    const usuario = req.usuario!;
    const { titulo, descricao, prioridade, situacao } = req.body;

    if (usuario.papel === PapelUsuario.DEVELOPER) {

      if (defeito.responsavelId !== usuario.id) {
        res.status(403).json({ erro: 'Você só pode atualizar bugs atribuidos a você' });
        return;
      }

      if (situacao && ![SituacaoDefeito.EM_PROGRESSO, SituacaoDefeito.RESOLVIDO].includes(situacao)) {
        res.status(403).json({ erro: 'Developer só pode alterar status para em_progresso ou resolvido' });
        return;
      }
    }

    if (usuario.papel === PapelUsuario.TESTER) {

      if (situacao && ![SituacaoDefeito.REABERTO, SituacaoDefeito.FECHADO].includes(situacao)) {
        res.status(403).json({ erro: 'Tester só pode alterar status para reaberto ou fechado' });
        return;
      }
    }

    //admin pode alterar qualquer campo livremente
    if (titulo) defeito.titulo = titulo;
    if (descricao !== undefined) defeito.descricao = descricao;
    if (prioridade) defeito.prioridade = prioridade;
    if (situacao) defeito.situacao = situacao;

    const defeitoAtualizado = await repositorioDefeitos().save(defeito);

    res.status(200).json({
      mensagem: 'Defeito atualizado com sucesso',
      dados: defeitoAtualizado,
    });
  } catch (erro) {
    console.error('Erro ao atualizar defeito:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//PATCH: atribuir bug a um developer (admin only)
export const atribuir = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const defeito = await repositorioDefeitos().findOne({
      where: { id: parseInt(req.params.id) },
    });

    if (!defeito) {
      res.status(404).json({ erro: 'Defeito não encontrado' });
      return;
    }

    const { responsavelId } = req.body;

    //procura se o usuário alvo existe e é developer
    const responsavel = await repositorioUsuarios().findOne({ where: { id: responsavelId } });
    if (!responsavel) {
      res.status(404).json({ erro: 'Usuário responsável não encontrado' });
      return;
    }

    if (responsavel.papel !== PapelUsuario.DEVELOPER) {
      res.status(400).json({ erro: 'Só é possível atribuir bugs a developers' });
      return;
    }

    defeito.responsavelId = responsavelId;
    const defeitoAtualizado = await repositorioDefeitos().save(defeito);

    res.status(200).json({
      mensagem: 'Defeito atribuído com sucesso',
      dados: defeitoAtualizado,
    });
  } catch (erro) {
    console.error('Erro ao atribuir defeito:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//DELETE: Deletar bug (admin only)
export const deletar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const defeito = await repositorioDefeitos().findOne({
      where: { id: parseInt(req.params.id) },
    });

    if (!defeito) {
      res.status(404).json({ erro: 'Defeito não encontrado' });
      return;
    }

    await repositorioDefeitos().remove(defeito);

    res.status(200).json({ mensagem: 'Defeito deletado com sucesso' });
  } catch (erro) {
    console.error('Erro ao deletar defeito:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};