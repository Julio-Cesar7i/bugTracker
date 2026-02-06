import { DataSource } from 'typeorm';
import dotenv from 'dotenv';

dotenv.config();

//Cria o DataSource do TypeORM: Principal conexão.
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres123',
  database: process.env.DB_NAME || 'bugtracker',

  synchronize: true,
  logging: false,
  // Importa todas as entidades da pasta entitiess
  entities: [__dirname + '/../entities/*.{ts,js}'],
});


// Criei uma função com retry logic. Tentando conectar ate 10 vezes.
export const conectarBancoDados = async (): Promise<void> => {
  let tentativas = 10;

  while (tentativas > 0) {
    try {
      await AppDataSource.initialize();
      console.log('Conectado ao PostgreSQL!');
      return;
    } catch (erro) {
      tentativas -= 1;
      console.log(`Esperando banco de dados... tentativas restantes: ${tentativas}`);

      if (tentativas === 0) {
        console.error('Não é possivel conectar ao banco de dados');
        throw erro;
      }

      // Espera 3 segundos antes de tentar novamente...
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
};