import { Router } from 'express';
import { registrar, login, usuarioAtual } from '../controllers/autenticacao.controller';
import { verificarAutenticacao } from '../middlewares/verificarAutenticacao';
import { validarRequisicao } from '../middlewares/validarRequisicao';
import { RegistroDto, LoginDto } from '../dtos/autenticacao.dto';

const router = Router();

// Rotas públicas
router.post('/register', validarRequisicao(RegistroDto), registrar);
router.post('/login', validarRequisicao(LoginDto), login);

// Rota protegida
router.get('/me', verificarAutenticacao, usuarioAtual);

export default router;