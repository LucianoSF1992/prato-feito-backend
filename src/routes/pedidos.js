const express = require('express');
const { body, validationResult } = require('express-validator');
const Pedido = require('../models/Pedido');
const Prato = require('../models/Prato');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Criar novo pedido
router.post('/', authMiddleware, [
  body('itens').isArray({ min: 1 }).withMessage('Pedido deve conter pelo menos 1 item'),
  body('itens.*.prato').isMongoId().withMessage('ID do prato inválido'),
  body('itens.*.quantidade').isInt({ min: 1 }).withMessage('Quantidade deve ser pelo menos 1'),
  body('formaPagamento').isIn(['pix', 'boleto', 'cartao_credito', 'cartao_debito']).withMessage('Forma de pagamento inválida'),
  body('enderecoEntrega').optional().isObject().withMessage('Endereço deve ser um objeto')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { itens, formaPagamento, enderecoEntrega, observacoes } = req.body;

    // Verificar se todos os pratos existem e estão disponíveis
    const pratosIds = itens.map(item => item.prato);
    const pratos = await Prato.find({ _id: { $in: pratosIds }, disponivel: true });

    if (pratos.length !== itens.length) {
      return res.status(400).json({ message: 'Alguns pratos não estão disponíveis' });
    }

    // Criar itens do pedido com preços atuais
    const itensPedido = itens.map(item => {
      const prato = pratos.find(p => p._id.toString() === item.prato);
      return {
        prato: item.prato,
        quantidade: item.quantidade,
        precoUnitario: prato.preco,
        subtotal: prato.preco * item.quantidade
      };
    });

    // Criar pedido
    const pedido = new Pedido({
      usuario: req.usuario._id,
      itens: itensPedido,
      formaPagamento,
      enderecoEntrega: enderecoEntrega || req.usuario.endereco,
      observacoes
    });

    await pedido.save();
    await pedido.populate('itens.prato', 'nome descricao preco');

    res.status(201).json({
      message: 'Pedido criado com sucesso',
      pedido
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar pedido', error: error.message });
  }
});

// Listar pedidos do usuário
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let filtro = { usuario: req.usuario._id };
    if (status) {
      filtro.status = status;
    }

    const pedidos = await Pedido.find(filtro)
      .populate('itens.prato', 'nome preco imagem')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Pedido.countDocuments(filtro);

    res.json({
      message: 'Pedidos encontrados',
      pedidos,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar pedidos', error: error.message });
  }
});

// Obter detalhes de um pedido
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const pedido = await Pedido.findOne({
      _id: req.params.id,
      usuario: req.usuario._id
    }).populate('itens.prato', 'nome descricao preco imagem');

    if (!pedido) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }

    res.json({
      message: 'Pedido encontrado',
      pedido
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar pedido', error: error.message });
  }
});

// Cancelar pedido
router.put('/:id/cancelar', authMiddleware, async (req, res) => {
  try {
    const pedido = await Pedido.findOne({
      _id: req.params.id,
      usuario: req.usuario._id
    });

    if (!pedido) {
      return res.status(404).json({ message: 'Pedido não encontrado' });
    }

    if (pedido.status !== 'pendente') {
      return res.status(400).json({ message: 'Só é possível cancelar pedidos pendentes' });
    }

    pedido.status = 'cancelado';
    await pedido.save();

    res.json({
      message: 'Pedido cancelado com sucesso',
      pedido
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao cancelar pedido', error: error.message });
  }
});

module.exports = router;
