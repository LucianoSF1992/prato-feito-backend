const mongoose = require('mongoose');

const pratoSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: [true, 'Nome do prato é obrigatório'],
    trim: true
  },
  descricao: {
    type: String,
    required: [true, 'Descrição é obrigatória'],
    maxlength: [500, 'Descrição não pode ter mais que 500 caracteres']
  },
  preco: {
    type: Number,
    required: [true, 'Preço é obrigatório'],
    min: [0, 'Preço deve ser positivo']
  },
  categoria: {
    type: String,
    enum: ['Entrada', 'Prato Principal', 'Sobremesa', 'Bebida'],
    default: 'Prato Principal'
  },
  imagem: {
    type: String,
    default: null
  },
  disponivel: {
    type: Boolean,
    default: true
  },
  ingredientes: [{
    type: String
  }]
}, {
  timestamps: true
});

// Índice para busca rápida
pratoSchema.index({ nome: 'text', descricao: 'text' });

module.exports = mongoose.model('Prato', pratoSchema);
