import { Router } from 'express';
import * as usuarioController from '../controllers/usuario.controller';
import { verificarAutenticacao } from '../middlewares/verificarAutenticacao';
import { verificarAutorizacao } from '../middlewares/verificarAutorizacao';

const router = Router();

//todas as rotas exigem autenticação
router.use(verificarAutenticacao);

//Listar todos os usuários
router.get(
  '/',
  verificarAutorizacao('listar:usuarios'),
  usuarioController.listar
);

//Ver usuário por ID
router.get(
  '/:id',
  verificarAutorizacao('visualizar:usuario', (req) => req.params.id),
  usuarioController.buscarPorId
);

//Alterar papel de um usuário (admin only)
router.put(
  '/:id/papel',
  verificarAutorizacao('alterar-papel:usuario'),
  usuarioController.alterarPapel
);

//Deletar usuário
router.delete(
  '/:id',
  verificarAutorizacao('deletar:usuario'),
  usuarioController.deletar
);

export default router;