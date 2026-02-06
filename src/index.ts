import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { conectarBancoDados } from './config/database';
import autenticacaoRoutes from './routes/autenticacaoRoutes';
import usuarioRoutes from './routes/usuarioRoutes';
import projetoRoutes from './routes/projetoRoutes';
import defeitoRoutes from './routes/defeitoRoutes';
import observacaoRoutes from './routes/observacaoRoutes';

// Carrega variáveis do .env
dotenv.config();

const app = express();
const PORTA = process.env.PORT || 3000;

// Middlewares globais
app.use(cors());           
app.use(express.json());   

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    mensagem: 'Bug Tracker API está funcionando',
    timestamp: new Date().toISOString(),
  });
});

// Registra todas as rotas
app.use('/api/auth', autenticacaoRoutes);       
app.use('/api/usuarios', usuarioRoutes);         
app.use('/api/projetos', projetoRoutes);         
app.use('/api/defeitos', defeitoRoutes);         
app.use('/api', observacaoRoutes);               

//Catch all para rotas não encontradas
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

//conecta ao banco e inicia o servidor
const iniciarServidor = async () => {
  try {
    await conectarBancoDados();

    app.listen(PORTA, () => {
      console.log(`Servidor rodando na porta ${PORTA}`);
      console.log(`API disponível em http://localhost:${PORTA}`);
    });
  } catch (erro) {
    console.error('Falha ao iniciar servidor:', erro);
    process.exit(1);
  }
};

iniciarServidor();