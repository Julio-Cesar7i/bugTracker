import { Response } from 'express';
import { AppDataSource } from '../config/database';
import { Usuario, PapelUsuario } from '../entities/Usuario';
import { RequisicaoAutenticada } from '../middlewares/verificarAutenticacao';

const repositorioUsuarios = () => AppDataSource.getRepository(Usuario);

//GET: listar todos os usuários (admin only)
export const listar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const usuarios = await repositorioUsuarios().find({
      order: { criadoEm: 'DESC' },
    });

    res.status(200).json({
      mensagem: 'Usuários listados com sucesso',
      dados: usuarios,
    });
  } catch (erro) {
    console.error('Erro ao listar usuários:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//GET: ver usuário por ID (admin only)
export const buscarPorId = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const usuario = await repositorioUsuarios().findOne({
      where: { id: req.params.id },
    });

    if (!usuario) {
      res.status(404).json({ erro: 'Usuário não encontrado' });
      return;
    }

    res.status(200).json({
      mensagem: 'Usuário encontrado',
      dados: usuario,
    });
  } catch (erro) {
    console.error('Erro ao buscar usuário:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//PUT: alterar role de um usuário (admin only)
export const alterarPapel = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const usuario = await repositorioUsuarios().findOne({
      where: { id: req.params.id },
    });

    if (!usuario) {
      res.status(404).json({ erro: 'Usuário não encontrado' });
      return;
    }

    const { papel } = req.body;

    if (!Object.values(PapelUsuario).includes(papel)) {
      res.status(400).json({
        erro: 'Papel nao encontrado. Use: admin, developer, tester ou reporter',
      });
      return;
    }

    usuario.papel = papel;
    const usuarioAtualizado = await repositorioUsuarios().save(usuario);

    res.status(200).json({
      mensagem: 'Papel do usuário atualizado com sucesso',
      dados: {
        id: usuarioAtualizado.id,
        nome: usuarioAtualizado.nome,
        email: usuarioAtualizado.email,
        papel: usuarioAtualizado.papel,
      },
    });
  } catch (erro) {
    console.error('Erro ao alterar papel:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//DELETE: deletar usuário (admin only)
export const deletar = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const usuario = await repositorioUsuarios().findOne({
      where: { id: req.params.id },
    });

    if (!usuario) {
      res.status(404).json({ erro: 'Usuário não encontrado' });
      return;
    }

    //importante impede que o usuario se autodelete.
    if (usuario.id === req.usuario!.id) {
      res.status(400).json({ erro: 'Você não pode deletar a si mesmo' });
      return;
    }

    await repositorioUsuarios().remove(usuario);

    res.status(200).json({ mensagem: 'Usuário deletado com sucesso' });
  } catch (erro) {
    console.error('Erro ao deletar usuário:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};