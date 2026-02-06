import { Router } from 'express';
import * as defeitoController from '../controllers/defeito.controller';
import { verificarAutenticacao } from '../middlewares/verificarAutenticacao';
import { verificarAutorizacao } from '../middlewares/verificarAutorizacao';
import { validarRequisicao } from '../middlewares/validarRequisicao';
import { CriarDefeitoDto, AtualizarDefeitoDto, AtribuirDefeitoDto } from '../dtos/defeito.dto';

const router = Router();

//todas as rotas precisam de autenticação
router.use(verificarAutenticacao);

//criar bug: admin, developer, tester, reporter
router.post(
  '/',
  verificarAutorizacao('criar:defeito'),
  validarRequisicao(CriarDefeitoDto),
  defeitoController.criar
);

//listar bugs com filtros: todos autenticados
router.get(
  '/',
  verificarAutorizacao('visualizar:defeito'),
  defeitoController.listar
);

//ver bug por ID: todos autenticados
router.get(
  '/:id',
  verificarAutorizacao('visualizar:defeito'),
  defeitoController.buscarPorId
);

//atualizar bug: regras especiais no controller
router.put(
  '/:id',
  verificarAutorizacao('atualizar:defeito'),
  validarRequisicao(AtualizarDefeitoDto),
  defeitoController.atualizar
);

//atribuir bug a developer: só admin
router.patch(
  '/:id/atribuir',
  verificarAutorizacao('atribuir:defeito'),
  validarRequisicao(AtribuirDefeitoDto),
  defeitoController.atribuir
);

//deletar bug: só admin
router.delete(
  '/:id',
  verificarAutorizacao('deletar:defeito'),
  defeitoController.deletar
);

export default router;