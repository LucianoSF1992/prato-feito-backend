const mongoose = require('mongoose');
const Prato = require('../models/Prato');
const Usuario = require('../models/Usuario');
const dotenv = require('dotenv');

dotenv.config();

const pratosIniciais = [
  {
    nome: 'Filé Mignon ao Molho Madeira',
    descricao: 'Filé mignon grelhado ao ponto, servido com molho madeira artesanal, arroz branco e batatas rústicas',
    preco: 45.90,
    categoria: 'Prato Principal',
    ingredientes: ['filé mignon', 'molho madeira', 'arroz', 'batatas', 'ervas finas']
  },
  {
    nome: 'Frango Grelhado com Legumes',
    descricao: 'Peito de frango grelhado, acompanhado de legumes frescos salteados e arroz integral',
    preco: 32.90,
    categoria: 'Prato Principal',
    ingredientes: ['peito de frango', 'legumes frescos', 'arroz integral', 'azeite', 'ervas']
  },
  {
    nome: 'Lasanha Bolonhesa',
    descricao: 'Lasanha tradicional com camadas de massa fresca, molho bolonhesa e queijo gratinado',
    preco: 38.90,
    categoria: 'Prato Principal',
    ingredientes: ['massa fresca', 'molho bolonhesa', 'queijo mussarela', 'presunto', 'tomate']
  },
  {
    nome: 'Peixe à Dore com Arroz',
    descricao: 'Filé de peixe empanado e frito, servido com arroz branco e salada verde',
    preco: 42.90,
    categoria: 'Prato Principal',
    ingredientes: ['filé de peixe', 'arroz', 'alface', 'tomate', 'limão']
  },
  {
    nome: 'Costela Assada com Batatas',
    descricao: 'Costela bovina assada lentamente, servida com batatas assadas e legumes',
    preco: 48.90,
    categoria: 'Prato Principal',
    ingredientes: ['costela bovina', 'batatas', 'cenoura', 'cebola', 'ervas']
  },
  {
    nome: 'Salada Caesar com Frango',
    descricao: 'Salada fresca com alface romana, frango grelhado, croutons e molho Caesar',
    preco: 28.90,
    categoria: 'Prato Principal',
    ingredientes: ['alface romana', 'peito de frango', 'croutons', 'queijo parmesão', 'molho Caesar']
  },
  {
    nome: 'Strogonoff de Carne',
    descricao: 'Cubos de carne ao molho cremoso de cogumelos, servido com arroz branco e batatas palha',
    preco: 35.90,
    categoria: 'Prato Principal',
    ingredientes: ['carne bovina', 'cogumelos', 'creme de leite', 'arroz', 'batatas palha']
  }
];

async function seedDatabase() {
  try {
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/prato-feito');
    console.log('✅ Conectado ao MongoDB');

    // Limpar dados existentes
    await Prato.deleteMany({});
    console.log('🧹 Dados antigos removidos');

    // Inserir pratos iniciais
    await Prato.insertMany(pratosIniciais);
    console.log('✅ Pratos inseridos com sucesso');

    // Criar usuário administrador (opcional)
    const adminExistente = await Usuario.findOne({ email: 'admin@pratofeito.com' });
    if (!adminExistente) {
      const admin = new Usuario({
        nome: 'Administrador',
        email: 'admin@pratofeito.com',
        senha: 'admin123',
        telefone: '11999999999'
      });
      await admin.save();
      console.log('✅ Usuário administrador criado');
    }

    console.log('🎉 Banco de dados populado com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao popular banco de dados:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Executar se for o arquivo principal
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, pratosIniciais };
