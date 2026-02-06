import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PapelUsuario } from '../entities/Usuario';

// Interface que define o que o token JWT contem
interface PayloadToken {
  id: string;
  papel: PapelUsuario;
}

//Extendendo o Request do Express para incluir os dados do usuario que esta autenticado
export interface RequisicaoAutenticada extends Request {
  usuario?: PayloadToken;
}


//Função auxiliar que estrai o token do header Athorization
const extrairToken = (cabecalhoAutorizacao: string | undefined): string | null => {
  if (!cabecalhoAutorizacao) {
    return null;
  }

  const partes = cabecalhoAutorizacao.split(' ');

  if (partes.length !== 2) {
    return null;
  }

  const [esquema, token] = partes;

  if (esquema.toLowerCase() !== 'bearer') {
    return null;
  }

  return token;
};

//middleware principal de autenticação
//intercepta toda requisição protegida e valida o JWT
export const verificarAutenticacao = (
  req: RequisicaoAutenticada,
  res: Response,
  next: NextFunction
): void => {
  try {
    const token = extrairToken(req.headers.authorization);

    //se não tem token = 401 Unauthorized
    if (!token) {
      res.status(401).json({ erro: 'Token de autenticação não foi fornecido' });
      return;
    }

    const segredo = process.env.JWT_SECRET || 'bug_tracker_secret_key_super_segura_2026';

    //decodifica e valida o token JWT
    //se o token for inválido ou expirado, lança um erro
    const payload = jwt.verify(token, segredo) as PayloadToken;

    req.usuario = payload;

    next(); 
  } catch (erro) {
    if (erro instanceof jwt.TokenExpiredError) {
      res.status(401).json({ erro: 'Token expirado' });
      return;
    }

    if (erro instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ erro: 'Token invalido' });
      return;
    }

    res.status(500).json({ erro: 'Error ao verificar autenticação' });
  }
};