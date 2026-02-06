import { Request, Response, NextFunction } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

//Middleware factory
//Uso nas rotas: validarRequisicao(CriarDefeitoDto)
export const validarRequisicao = (dtoClass: any) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {

    const dtoInstance = plainToInstance(dtoClass, req.body);

    const erros = await validate(dtoInstance, {
      whitelist: true,          
      forbidNonWhitelisted: true, 
    });

    // havendo erros, retorna 400 na lista
    if (erros.length > 0) {
      const mensagensErro = erros.map((erro) => {
        const restricoes = erro.constraints ? Object.values(erro.constraints) : [];
        return {
          campo: erro.property,
          erros: restricoes,
        };
      });

      res.status(400).json({
        erro: 'Dados de entrada inválidos',
        detalhes: mensagensErro,
      });
      return;
    }

    req.body = dtoInstance;
    next();
  };
};