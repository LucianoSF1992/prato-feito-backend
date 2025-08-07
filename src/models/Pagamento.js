const mongoose = require('mongoose');

const pagamentoSchema = new mongoose.Schema({
  pedido: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pedido',
    required: true
  },
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  valor: {
    type: Number,
    required: true
  },
  formaPagamento: {
    type: String,
    enum: ['pix', 'boleto', 'cartao_credito', 'cartao_debito'],
    required: true
  },
  status: {
    type: String,
    enum: ['pendente', 'processando', 'confirmado', 'falhou', 'reembolsado'],
    default: 'pendente'
  },
  transacaoId: {
    type: String,
    unique: true
  },
  dadosPagamento: {
    type: mongoose.Schema.Types.Mixed
  },
  dataConfirmacao: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Pagamento', pagamentoSchema);
