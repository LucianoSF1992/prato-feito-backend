const mongoose = require('mongoose');

const itemPedidoSchema = new mongoose.Schema({
  prato: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Prato',
    required: true
  },
  quantidade: {
    type: Number,
    required: true,
    min: [1, 'Quantidade deve ser pelo menos 1']
  },
  precoUnitario: {
    type: Number,
    required: true
  },
  subtotal: {
    type: Number,
    required: true
  }
});

const pedidoSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  itens: [itemPedidoSchema],
  total: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pendente', 'confirmado', 'preparando', 'pronto', 'entregue', 'cancelado'],
    default: 'pendente'
  },
  enderecoEntrega: {
    rua: String,
    numero: String,
    complemento: String,
    bairro: String,
    cidade: String,
    estado: String,
    cep: String
  },
  observacoes: {
    type: String,
    maxlength: [500, 'Observações não podem ter mais que 500 caracteres']
  },
  formaPagamento: {
    type: String,
    enum: ['pix', 'boleto', 'cartao_credito', 'cartao_debito'],
    required: true
  },
  pagamentoConfirmado: {
    type: Boolean,
    default: false
  },
  dataEntrega: {
    type: Date
  }
}, {
  timestamps: true
});

// Calcular total automaticamente
pedidoSchema.pre('save', function(next) {
  this.total = this.itens.reduce((sum, item) => sum + item.subtotal, 0);
  next();
});

module.exports = mongoose.model('Pedido', pedidoSchema);
