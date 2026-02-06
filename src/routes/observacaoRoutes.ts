import { Router } from 'express';
import * as observacaoController from '../controllers/observacao.controller';
import { verificarAutenticacao } from '../middlewares/verificarAutenticacao';
import { verificarAutorizacao } from '../middlewares/verificarAutorizacao';
import { validarRequisicao } from '../middlewares/validarRequisicao';
import { CriarObservacaoDto } from '../dtos/observacao.dto';

const router = Router();

//todas as rotas exigem autenticação
router.use(verificarAutenticacao);

//criar comentário em um bug
router.post(
  '/defeitos/:defeitoId/observacoes',
  verificarAutorizacao('criar:observacao'),
  validarRequisicao(CriarObservacaoDto),
  observacaoController.criar
);

//listar comentários de um bug
router.get(
  '/defeitos/:defeitoId/observacoes',
  verificarAutorizacao('visualizar:defeito'),
  observacaoController.listar
);

//deletar comentário (autor ou admin — checagem adicional no controller)
router.delete(
  '/observacoes/:id',
  verificarAutorizacao('criar:observacao'),
  observacaoController.deletar
);

export default router;