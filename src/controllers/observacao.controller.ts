import { Response } from 'express';
import { AppDataSource } from '../config/database';
import { Observacao } from '../entities/Observacao';
import { Defeito } from '../entities/Defeito';
import { PapelUsuario } from '../entities/Usuario';
import { RequisicaoAutenticada } from '../middlewares/verificarAutenticacao';

const repositorioObservacoes = () => AppDataSource.getRepository(Observacao);
const repositorioDefeitos = () => AppDataSource.getRepository(Defeito);

//POST: Criar comentário
export const criar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const defeitoId = parseInt(req.params.defeitoId);
    const { conteudo } = req.body;
    const usuario = req.usuario!;

    const defeito = await repositorioDefeitos().findOne({ where: { id: defeitoId } });
    if (!defeito) {
      res.status(404).json({ erro: 'Defeito não encontrado' });
      return;
    }

    if (usuario.papel === PapelUsuario.REPORTER && defeito.relatorId !== usuario.id) {
      res.status(403).json({ erro: 'Reporter só pode comentar em bugs que reportou' });
      return;
    }

    const observacao = repositorioObservacoes().create({
      conteudo,
      defeitoId,
      autorId: usuario.id,
    });

    const observacaoSalva = await repositorioObservacoes().save(observacao);

    const observacaoCompleta = await repositorioObservacoes().findOne({
      where: { id: observacaoSalva.id },
      relations: ['autor'],
    });

    res.status(201).json({
      mensagem: 'Observação criada com sucesso',
      dados: observacaoCompleta,
    });
  } catch (erro) {
    console.error('Erro ao criar observação:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//GET:Listar comentários de um bug
export const listar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const defeitoId = parseInt(req.params.defeitoId);

    const defeito = await repositorioDefeitos().findOne({ where: { id: defeitoId } });
    if (!defeito) {
      res.status(404).json({ erro: 'Defeito não encontrado' });
      return;
    }

    const observacoes = await repositorioObservacoes().find({
      where: { defeitoId },
      relations: ['autor'],
      order: { criadoEm: 'ASC' }, // Ordem cronológica
    });

    res.status(200).json({
      mensagem: 'Observações listadas com sucesso',
      dados: observacoes,
    });
  } catch (erro) {
    console.error('Erro ao listar observações:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//DELETE:Deletar comentário
export const deletar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const observacao = await repositorioObservacoes().findOne({
      where: { id: parseInt(req.params.id) },
      relations: ['autor'],
    });

    if (!observacao) {
      res.status(404).json({ erro: 'Observação não encontrada' });
      return;
    }

    const usuario = req.usuario!;

    if (usuario.papel !== PapelUsuario.ADMIN && observacao.autorId !== usuario.id) {
      res.status(403).json({ erro: 'Você só pode deletar suas próprias observações' });
      return;
    }

    await repositorioObservacoes().remove(observacao);

    res.status(200).json({ mensagem: 'Observação deletada com sucesso' });
  } catch (erro) {
    console.error('Erro ao deletar observação:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};