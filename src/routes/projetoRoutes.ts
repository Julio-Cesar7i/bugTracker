import { Router } from 'express';
import * as projetoController from '../controllers/projeto.controller';
import { verificarAutenticacao } from '../middlewares/verificarAutenticacao';
import { verificarAutorizacao } from '../middlewares/verificarAutorizacao';
import { validarRequisicao } from '../middlewares/validarRequisicao';
import { CriarProjetoDto, AtualizarProjetoDto } from '../dtos/projeto.dto';

const router = Router();

//todas as rotas de projeto precisam de autenticação
router.use(verificarAutenticacao);

//criar projeto: só o admin
router.post(
  '/',
  verificarAutorizacao('criar:projeto'),
  validarRequisicao(CriarProjetoDto),
  projetoController.criar
);

//listar projetos: todos os autenticados
router.get(
  '/',
  verificarAutorizacao('visualizar:projeto'),
  projetoController.listar
);

//veificar projeto por ID: todos autenticados
router.get(
  '/:id',
  verificarAutorizacao('visualizar:projeto'),
  projetoController.buscarPorId
);

//atualizar projeto: só admin
router.put(
  '/:id',
  verificarAutorizacao('gerenciar:projeto'),
  validarRequisicao(AtualizarProjetoDto),
  projetoController.atualizar
);

//deletar projeto: só admin
router.delete(
  '/:id',
  verificarAutorizacao('gerenciar:projeto'),
  projetoController.deletar
);

export default router;