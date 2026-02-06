import { Response, NextFunction } from 'express';
import { RequisicaoAutenticada } from './verificarAutenticacao';
import { PapelUsuario } from '../entities/Usuario';

//o tipo de função que valida se uma ação é permitida
//recebe o papel, o ID do recurso e o ID do usuário
type ValidadorPermissao = (papel: PapelUsuario, idRecurso?: string, idUsuario?: string) => boolean;

//MATRIZ DE PERMISSÕES
const matrizPermissoes: Record<string, Record<PapelUsuario, ValidadorPermissao>> = {
    //Users
  'criar:usuario': {
    [PapelUsuario.ADMIN]: () => true,       //Admin que pode criar usuários
    [PapelUsuario.DEVELOPER]: () => false,
    [PapelUsuario.TESTER]: () => false,
    [PapelUsuario.REPORTER]: () => false,
  },
  'listar:usuarios': {
    [PapelUsuario.ADMIN]: () => true,
    [PapelUsuario.DEVELOPER]: () => true,
    [PapelUsuario.TESTER]: () => true,
    [PapelUsuario.REPORTER]: () => false,   //reporter não podera listar todos
  },
  'visualizar:usuario': {
    [PapelUsuario.ADMIN]: () => true,
    [PapelUsuario.DEVELOPER]: () => true,
    [PapelUsuario.TESTER]: () => true,
    [PapelUsuario.REPORTER]: (_, idRecurso, idUsuario) => idRecurso === idUsuario,
  },
  'atualizar:usuario': {
    [PapelUsuario.ADMIN]: () => true,
    [PapelUsuario.DEVELOPER]: (_, idRecurso, idUsuario) => idRecurso === idUsuario,
    [PapelUsuario.TESTER]: (_, idRecurso, idUsuario) => idRecurso === idUsuario,
    [PapelUsuario.REPORTER]: (_, idRecurso, idUsuario) => idRecurso === idUsuario,
  },
  'deletar:usuario': {
    [PapelUsuario.ADMIN]: () => true,       //so o admin pode deletar usuarios
    [PapelUsuario.DEVELOPER]: () => false,
    [PapelUsuario.TESTER]: () => false,
    [PapelUsuario.REPORTER]: () => false,
  },
  'alterar-papel:usuario': {
    [PapelUsuario.ADMIN]: () => true,       //so o admin pode alterar papel
    [PapelUsuario.DEVELOPER]: () => false,
    [PapelUsuario.TESTER]: () => false,
    [PapelUsuario.REPORTER]: () => false,
  },

  // ===== PROJETOS =====
  'criar:projeto': {
    [PapelUsuario.ADMIN]: () => true,       //so o admin gerencia projetos
    [PapelUsuario.DEVELOPER]: () => false,
    [PapelUsuario.TESTER]: () => false,
    [PapelUsuario.REPORTER]: () => false,
  },
  'gerenciar:projeto': {
    [PapelUsuario.ADMIN]: () => true,
    [PapelUsuario.DEVELOPER]: () => false,
    [PapelUsuario.TESTER]: () => false,
    [PapelUsuario.REPORTER]: () => false,
  },
  'visualizar:projeto': {
    [PapelUsuario.ADMIN]: () => true,
    [PapelUsuario.DEVELOPER]: () => true,   //todos os usuarios podem ver projetos
    [PapelUsuario.TESTER]: () => true,
    [PapelUsuario.REPORTER]: () => true,
  },

 //Bugs
  'criar:defeito': {
    [PapelUsuario.ADMIN]: () => true,
    [PapelUsuario.DEVELOPER]: () => true,
    [PapelUsuario.TESTER]: () => true,
    [PapelUsuario.REPORTER]: () => true,    //todos reportam bugs
  },
  'visualizar:defeito': {
    [PapelUsuario.ADMIN]: () => true,
    [PapelUsuario.DEVELOPER]: () => true,
    [PapelUsuario.TESTER]: () => true,
    [PapelUsuario.REPORTER]: () => true,    //todos veem bugs
  },
  'atualizar:defeito': {
    [PapelUsuario.ADMIN]: () => true,
    [PapelUsuario.DEVELOPER]: () => true,   //regras específicas no controller
    [PapelUsuario.TESTER]: () => true,
    [PapelUsuario.REPORTER]: () => false,   //reporter nao pode atualizar bugs
  },
  'atribuir:defeito': {
    [PapelUsuario.ADMIN]: () => true,       //só o admin atribui bugs
    [PapelUsuario.DEVELOPER]: () => false,
    [PapelUsuario.TESTER]: () => false,
    [PapelUsuario.REPORTER]: () => false,
  },
  'deletar:defeito': {
    [PapelUsuario.ADMIN]: () => true,       //só o admin deleta bugs
    [PapelUsuario.DEVELOPER]: () => false,
    [PapelUsuario.TESTER]: () => false,
    [PapelUsuario.REPORTER]: () => false,
  },

  //Observações
  'criar:observacao': {
    [PapelUsuario.ADMIN]: () => true,
    [PapelUsuario.DEVELOPER]: () => true,
    [PapelUsuario.TESTER]: () => true,
    [PapelUsuario.REPORTER]: () => true,    //Regras especificas no controller
  },
  'gerenciar:observacao': {
    [PapelUsuario.ADMIN]: () => true,
    //Outros só podem gerenciar suas proprias observações
    [PapelUsuario.DEVELOPER]: (_, idRecurso, idUsuario) => idRecurso === idUsuario,
    [PapelUsuario.TESTER]: (_, idRecurso, idUsuario) => idRecurso === idUsuario,
    [PapelUsuario.REPORTER]: (_, idRecurso, idUsuario) => idRecurso === idUsuario,
  },
};

//Função que consultando a matriz para verificar se a ação é permitida
const verificarPermissao = (
  acao: string,
  papel: PapelUsuario,
  idRecurso?: string,
  idUsuario?: string
): boolean => {
  const permissoesPorPapel = matrizPermissoes[acao];

  if (!permissoesPorPapel) {
    return false;
  }

  const validador = permissoesPorPapel[papel];

  if (!validador) {
    return false; 
  }

  return validador(papel, idRecurso, idUsuario);
};

export const verificarAutorizacao = (
  acao: string,
  extrairIdRecurso?: (req: RequisicaoAutenticada) => string | undefined
) => {
  return (req: RequisicaoAutenticada, res: Response, next: NextFunction): void => {
    const usuario = req.usuario;

    if (!usuario) {
      res.status(401).json({ erro: 'Usuário não autenticado' });
      return;
    }

    const idRecurso = extrairIdRecurso ? extrairIdRecurso(req) : undefined;
    const temPermissao = verificarPermissao(acao, usuario.papel, idRecurso, usuario.id);

    if (!temPermissao) {
      res.status(403).json({ erro: 'Acesso negado: permissão insuficiente' });
      return;
    }

    next();
  };
};