import 'reflect-metadata';
import { conectarBancoDados, AppDataSource } from '../config/database';
import { Usuario, PapelUsuario } from '../entities/Usuario';
import { Projeto } from '../entities/Projeto';
import { Defeito, PrioridadeDefeito, SituacaoDefeito } from '../entities/Defeito';
import { Observacao } from '../entities/Observacao';
import bcrypt from 'bcryptjs';

const executarSeed = async () => {
  try {
    console.log('iniciando seed do banco de dados...');

    //conecta ao banco
    await conectarBancoDados();

    //obtem os repositórios "tabelas"
    const repositorioUsuarios = AppDataSource.getRepository(Usuario);
    const repositorioProjetos = AppDataSource.getRepository(Projeto);
    const repositorioDefeitos = AppDataSource.getRepository(Defeito);
    const repositorioObservacoes = AppDataSource.getRepository(Observacao);

    //limpa todas as tabelas
    await AppDataSource.query('TRUNCATE TABLE "observacoes" CASCADE');
    await AppDataSource.query('TRUNCATE TABLE "defeitos" CASCADE');
    await AppDataSource.query('TRUNCATE TABLE "projetos" CASCADE');
    await AppDataSource.query('TRUNCATE TABLE "usuarios" CASCADE');

    //cria 4 users
    console.log('Criando usuários...');
    const usuarios = await Promise.all([
      repositorioUsuarios.save(
        repositorioUsuarios.create({
          nome: 'Admin jose',
          email: 'admin@bugtrack.com',
          senhaHash: await bcrypt.hash('admin123', 10),
          papel: PapelUsuario.ADMIN,
        })
      ),
      repositorioUsuarios.save(
        repositorioUsuarios.create({
          nome: 'joao Dev',
          email: 'joao@bugtrack.com',
          senhaHash: await bcrypt.hash('dev123', 10),
          papel: PapelUsuario.DEVELOPER,
        })
      ),
      repositorioUsuarios.save(
        repositorioUsuarios.create({
          nome: 'welson Tester',
          email: 'welson@bugtrack.com',
          senhaHash: await bcrypt.hash('tester123', 10),
          papel: PapelUsuario.TESTER,
        })
      ),
      repositorioUsuarios.save(
        repositorioUsuarios.create({
          nome: 'julio Reporter',
          email: 'julio@bugtrack.com',
          senhaHash: await bcrypt.hash('reporter123', 10),
          papel: PapelUsuario.REPORTER,
        })
      ),
    ]);

    const [admin, joao, welson, julio] = usuarios;
    console.log(`Criados ${usuarios.length} usuários`);

    //cria 2 projects
    console.log('Criando projetos...');
    const projetos = await Promise.all([
      repositorioProjetos.save(
        repositorioProjetos.create({
          nome: 'API Backend',
          descricao: 'Sistema de API REST para gerenciamento de bugs',
        })
      ),
      repositorioProjetos.save(
        repositorioProjetos.create({
          nome: 'App Mobile',
          descricao: 'Aplicativo móvel para rastreamento de defeitos',
        })
      ),
    ]);

    const [apiBackend, appMobile] = projetos;
    console.log(`Criados ${projetos.length} projetos`);

    //Criar 6 bugs
    console.log('Criando defeitos...');
    const defeitos = await Promise.all([
      repositorioDefeitos.save(
        repositorioDefeitos.create({
          titulo: 'Erro ao fazer login com credenciais validas',
          descricao: 'Sistema retorna erro 500 ao tentar fazer login com usuario e senha corretos',
          prioridade: PrioridadeDefeito.CRITICA,
          situacao: SituacaoDefeito.ABERTO,
          projetoId: apiBackend.id,
          relatorId: welson.id,
          responsavelId: joao.id,
        })
      ),
      repositorioDefeitos.save(
        repositorioDefeitos.create({
          titulo: 'Interface de listagem não pode carregar dados',
          descricao: 'A tela de listagem de bugs fica em branco após login',
          prioridade: PrioridadeDefeito.ALTA,
          situacao: SituacaoDefeito.EM_PROGRESSO,
          projetoId: appMobile.id,
          relatorId: julio.id,
          responsavelId: joao.id,
        })
      ),
      repositorioDefeitos.save(
        repositorioDefeitos.create({
          titulo: 'Botão de salvar não responde',
          descricao: 'nada acontece',
          prioridade: PrioridadeDefeito.MEDIA,
          situacao: SituacaoDefeito.ABERTO,
          projetoId: appMobile.id,
          relatorId: welson.id,
          responsavelId: null,
        })
      ),
      repositorioDefeitos.save(
        repositorioDefeitos.create({
          titulo: 'Texto de ajuda com erro ortográfico',
          descricao: 'O texto de ajuda na tela principal contém erros de português',
          prioridade: PrioridadeDefeito.BAIXA,
          situacao: SituacaoDefeito.RESOLVIDO,
          projetoId: appMobile.id,
          relatorId: julio.id,
          responsavelId: joao.id,
        })
      ),
      repositorioDefeitos.save(
        repositorioDefeitos.create({
          titulo: 'API retorna 404 para rota de atualização',
          descricao: 'Endpoint PUT /api/bugs/:id retorna 404 mesmo com ID válido',
          prioridade: PrioridadeDefeito.ALTA,
          situacao: SituacaoDefeito.REABERTO,
          projetoId: apiBackend.id,
          relatorId: welson.id,
          responsavelId: joao.id,
        })
      ),
      repositorioDefeitos.save(
        repositorioDefeitos.create({
          titulo: 'Performance lenta ao carregar dashboard',
          descricao: 'Dashboard demora mais de 10 segundos para carregar completamente',
          prioridade: PrioridadeDefeito.MEDIA,
          situacao: SituacaoDefeito.FECHADO,
          projetoId: apiBackend.id,
          relatorId: julio.id,
          responsavelId: joao.id,
        })
      ),
    ]);

    console.log(`Criados ${defeitos.length} defeitos`);

    //criar 4 comentarias 
    console.log('Criando observações...');
    const observacoes = await Promise.all([
      repositorioObservacoes.save(
        repositorioObservacoes.create({
          conteudo: 'Identifiquei o problema, é um erro no middleware de autenticação',
          defeitoId: defeitos[0].id,
          autorId: joao.id,
        })
      ),
      repositorioObservacoes.save(
        repositorioObservacoes.create({
          conteudo: 'Já corrigi o problema e fiz deploy em staging para testes',
          defeitoId: defeitos[0].id,
          autorId: joao.id,
        })
      ),
      repositorioObservacoes.save(
        repositorioObservacoes.create({
          conteudo: 'Problema confirmado também no iOS, não é só no Android',
          defeitoId: defeitos[1].id,
          autorId: welson.id,
        })
      ),
      repositorioObservacoes.save(
        repositorioObservacoes.create({
          conteudo: 'Correção ortográfica aplicada e validada',
          defeitoId: defeitos[3].id,
          autorId: joao.id,
        })
      ),
    ]);

    console.log(`Criadas ${observacoes.length} observações`);

    
    console.log('Seed concluído com sucesso!');
    console.log('\n Resumo:');
    console.log(`   - ${usuarios.length} usuários`);
    console.log(`   - ${projetos.length} projetos`);
    console.log(`   - ${defeitos.length} defeitos`);
    console.log(`   - ${observacoes.length} observações`);
    console.log('\n Credenciais de acesso:');
    console.log('   Admin:     admin@bugtrack.com / admin123');
    console.log('   Developer: joao@bugtrack.com / dev123');
    console.log('   Tester:    welson@bugtrack.com / tester123');
    console.log('   Reporter:  julio@bugtrack.com / reporter123');

    await AppDataSource.destroy();
    process.exit(0);
  } catch (erro) {
    console.error('ero ao executar seed:', erro);
    process.exit(1);
  }
};

executarSeed();