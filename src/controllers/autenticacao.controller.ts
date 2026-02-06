import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { Usuario } from '../entities/Usuario';
import { RequisicaoAutenticada } from '../middlewares/verificarAutenticacao';

const repositorioUsuarios = () => AppDataSource.getRepository(Usuario);

//POST: Registra novo usuário
export const registrar = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nome, email, senha } = req.body;

    const usuarioExistente = await repositorioUsuarios().findOne({ where: { email } });
    if (usuarioExistente) {
      res.status(400).json({ erro: 'Email já cadastrado' });
      return;
    }

    //Hash da senha
    const senhaHash = await bcrypt.hash(senha, 10);

    //Cria e salva o usuário (role padrão: reporter)
    const novoUsuario = repositorioUsuarios().create({
      nome,
      email,
      senhaHash,
    });

    const usuarioSalvo = await repositorioUsuarios().save(novoUsuario);

    res.status(201).json({
      mensagem: 'Usuário registrado com sucesso',
      dados: {
        id: usuarioSalvo.id,
        nome: usuarioSalvo.nome,
        email: usuarioSalvo.email,
        papel: usuarioSalvo.papel,
      },
    });
  } catch (erro) {
    console.error('Erro ao registrar:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//POST: faz login e retorna JWT
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, senha } = req.body;

    // Busca o usuário e a senha 
    
    const usuario = await repositorioUsuarios()
      .createQueryBuilder('usuario')
      .addSelect('usuario.senhaHash')
      .where('usuario.email = :email', { email })
      .getOne();

    if (!usuario) {
      res.status(401).json({ erro: 'Credenciais inválidas' });
      return;
    }

    //Compara a senha digitada com o hash armazenado
    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaValida) {
      res.status(401).json({ erro: 'Credenciais inválidas' });
      return;
    }

    //gera o token JWT contendo o ID e o papel do usuario
    const segredo = process.env.JWT_SECRET || 'bug_tracker_secret_key_super_segura_2026';
    const token = jwt.sign(
      { id: usuario.id, papel: usuario.papel },
      segredo,
      { expiresIn: '24h' } //tempo de expiração do token
    );

    res.status(200).json({
      mensagem: 'Login realizado com sucesso',
      dados: {
        token,
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          papel: usuario.papel,
        },
      },
    });
  } catch (erro) {
    console.error('Erro ao fazer login:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

//GET: retorna dados do usuario autenticado
export const usuarioAtual = async (req: RequisicaoAutenticada, res: Response): Promise<void> => {
  try {
    const usuario = await repositorioUsuarios().findOne({
      where: { id: req.usuario!.id },
    });

    if (!usuario) {
      res.status(404).json({ erro: 'Usuário não encontrado' });
      return;
    }

    res.status(200).json({
      mensagem: 'Usuário autenticado',
      dados: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        papel: usuario.papel,
        criadoEm: usuario.criadoEm,
      },
    });
  } catch (erro) {
    console.error('Erro ao buscar usuário:', erro);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};