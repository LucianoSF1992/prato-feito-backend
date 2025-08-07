const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Pagamento = require('../models/Pagamento');
const Pedido = require('../models/Pedido');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Criar pagamento via cartão
router.post('/cartao', authMiddleware, async (req, res) => {
  try {
    const { pedidoId, paymentMethodId } = req.body;

    const pedido = await Pedido.findOne({
      _id: pedidoId,
      usuario: req.usuario._id
    });

    if (!pedido) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }

    if (pedido.pagamentoConfirmado) {
      return res.status(400).json({ message: 'Pagamento já foi processado' });
    }

    // Criar pagamento no Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(pedido.total * 100), // Converter para centavos
      currency: 'brl',
      payment_method: paymentMethodId,
      confirm: true,
      return_url: `${process.env.FRONTEND_URL}/pedidos/${pedidoId}`
    });

    // Criar registro de pagamento
    const pagamento = new Pagamento({
      pedido: pedidoId,
      usuario: req.usuario._id,
      valor: pedido.total,
      formaPagamento: 'cartao_credito',
      transacaoId: paymentIntent.id,
      status: paymentIntent.status === 'succeeded' ? 'confirmado' : 'processando'
    });

    await pagamento.save();

    if (paymentIntent.status === 'succeeded') {
      pedido.pagamentoConfirmado = true;
      pedido.status = 'confirmado';
      await pedido.save();
    }

    res.json({
      message: 'Pagamento processado com sucesso',
      pagamento,
      clientSecret: paymentIntent.client_secret
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao processar pagamento', error: error.message });
  }
});

// Criar pagamento via PIX
router.post('/pix', authMiddleware, async (req, res) => {
  try {
    const { pedidoId } = req.body;

    const pedido = await Pedido.findOne({
      _id: pedidoId,
      usuario: req.usuario._id
    });

    if (!pedido) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }

    if (pedido.pagamentoConfirmado) {
      return res.status(400).json({ message: 'Pagamento já foi processado' });
    }

    // Criar QR Code PIX (simulação)
    const qrCode = `00020126580014BR.GOV.BCB.PIX0126${req.usuario.email}5204000053039865404${Math.round(pedido.total * 100).toString().padStart(10, '0')}5802BR5925${req.usuario.nome}6009SAO PAULO62070503***6304${Date.now()}`;
    
    const pagamento = new Pagamento({
      pedido: pedidoId,
      usuario: req.usuario._id,
      valor: pedido.total,
      formaPagamento: 'pix',
      transacaoId: `pix_${Date.now()}`,
      status: 'pendente',
      dadosPagamento: { qrCode }
    });

    await pagamento.save();

    res.json({
      message: 'QR Code PIX gerado com sucesso',
      pagamento,
      qrCode
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao gerar PIX', error: error.message });
  }
});

// Criar boleto
router.post('/boleto', authMiddleware, async (req, res) => {
  try {
    const { pedidoId } = req.body;

    const pedido = await Pedido.findOne({
      _id: pedidoId,
      usuario: req.usuario._id
    });

    if (!pedido) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }

    if (pedido.pagamentoConfirmado) {
      return res.status(400).json({ message: 'Pagamento já foi processado' });
    }

    // Gerar código de boleto (simulação)
    const codigoBoleto = `${Date.now().toString()}${Math.round(pedido.total * 100).toString().padStart(10, '0')}`;
    const linhaDigitavel = `34191.79001 01043.300097 00000.000000 0 ${Math.round(pedido.total * 100).toString().padStart(10, '0')}`;
    
    const pagamento = new Pagamento({
      pedido: pedidoId,
      usuario: req.usuario._id,
      valor: pedido.total,
      formaPagamento: 'boleto',
      transacaoId: `boleto_${Date.now()}`,
      status: 'pendente',
      dadosPagamento: {
        codigoBoleto,
        linhaDigitavel,
        dataVencimento: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 dias
      }
    });

    await pagamento.save();

    res.json({
      message: 'Boleto gerado com sucesso',
      pagamento,
      codigoBoleto,
      linhaDigitavel
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao gerar boleto', error: error.message });
  }
});

// Confirmar pagamento (webhook ou manual)
router.post('/confirmar', authMiddleware, async (req, res) => {
  try {
    const { pagamentoId } = req.body;

    const pagamento = await Pagamento.findOne({
      _id: pagamentoId,
      usuario: req.usuario._id
    });

    if (!pagamento) {
      return res.status(404).json({ message: 'Pagamento não encontrado' });
    }

    if (pagamento.status === 'confirmado') {
      return res.status(400).json({ message: 'Pagamento já foi confirmado' });
    }

    pagamento.status = 'confirmado';
    pagamento.dataConfirmacao = new Date();
    await pagamento.save();

    // Atualizar pedido
    const pedido = await Pedido.findById(pagamento.pedido);
    pedido.pagamentoConfirmado = true;
    pedido.status = 'confirmado';
    await pedido.save();

    res.json({
      message: 'Pagamento confirmado com sucesso',
      pagamento
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao confirmar pagamento', error: error.message });
  }
});

// Listar pagamentos do usuário
router.get('/', authMiddleware, async (req, res) => {
  try {
    const pagamentos = await Pagamento.find({ usuario: req.usuario._id })
      .populate('pedido', 'total status')
      .sort({ createdAt: -1 });

    res.json({
      message: 'Pagamentos encontrados',
      pagamentos
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar pagamentos', error: error.message });
  }
});

module.exports = router;
