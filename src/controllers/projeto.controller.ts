import { Response } from 'express';
import { AppDataSource } from '../config/database';
import { Projeto } from '../entities/Projeto';
import { RequisicaoAutenticada } from '../middlewares/verificarAutenticacao';

const repositorioProjetos = () => AppDataSource.getRepository(Projeto);

//POST: criar projeto (apenas o admin)
export const criar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const { nome, descricao } = req.body;

    const projeto = repositorioProjetos().create({ nome, descricao });
    const projetoSalvo = await repositorioProjetos().save(projeto);

    res.status(201).json({
      mensagem: 'Projeto criado com sucesso',
      dados: projetoSalvo,
    });
  } catch (erro) {
    console.error('Erro ao criar projeto:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//GET: liistar todos os projetos
export const listar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const projetos = await repositorioProjetos().find({
      order: { criadoEm: 'DESC' },
    });

    res.status(200).json({
      mensagem: 'Projetos listados com sucesso',
      dados: projetos,
    });
  } catch (erro) {
    console.error('Erro ao listar projetos:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//GET: ver projeto por ID com os seus bugs
export const buscarPorId = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const projeto = await repositorioProjetos().findOne({
      where: { id: parseInt(req.params.id) },
      relations: ['defeitos', 'defeitos.relator', 'defeitos.responsavel'],
    });

    if (!projeto) {
      res.status(404).json({ erro: 'Projeto não encontrado' });
      return;
    }

    res.status(200).json({
      mensagem: 'Projeto encontrado',
      dados: projeto,
    });
  } catch (erro) {
    console.error('Erro ao buscar projeto:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//PUT: atualizar projeto (apenas admin)
export const atualizar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const projeto = await repositorioProjetos().findOne({
      where: { id: parseInt(req.params.id) },
    });

    if (!projeto) {
      res.status(404).json({ erro: 'Projeto não encontrado' });
      return;
    }

    const { nome, descricao } = req.body;
    if (nome) projeto.nome = nome;
    if (descricao !== undefined) projeto.descricao = descricao;

    const projetoAtualizado = await repositorioProjetos().save(projeto);

    res.status(200).json({
      mensagem: 'Projeto atualizado com sucesso',
      dados: projetoAtualizado,
    });
  } catch (erro) {
    console.error('Erro em atualizar projeto:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//DELETE: Deletar projeto (apenas admin)
export const deletar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const projeto = await repositorioProjetos().findOne({
      where: { id: parseInt(req.params.id) },
    });

    if (!projeto) {
      res.status(404).json({ erro: 'Projeto não encontrado' });
      return;
    }

    await repositorioProjetos().remove(projeto);

    res.status(200).json({ mensagem: 'Projeto deletado com sucesso' });
  } catch (erro) {
    console.error('Erro em deletar projeto:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};