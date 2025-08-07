const express = require('express');
const Prato = require('../models/Prato');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Listar todos os pratos disponíveis
router.get('/', async (req, res) => {
  try {
    const { categoria, search } = req.query;
    let filtro = { disponivel: true };

    if (categoria) {
      filtro.categoria = categoria;
    }

    if (search) {
      filtro.$or = [
        { nome: { $regex: search, $options: 'i' } },
        { descricao: { $regex: search, $options: 'i' } }
      ];
    }

    const pratos = await Prato.find(filtro).sort({ nome: 1 });
    
    res.json({
      message: 'Pratos encontrados',
      quantidade: pratos.length,
      pratos
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar pratos', error: error.message });
  }
});

// Obter detalhes de um prato específico
router.get('/:id', async (req, res) => {
  try {
    const prato = await Prato.findById(req.params.id);
    
    if (!prato) {
      return res.status(404).json({ message: 'Prato não encontrado' });
    }

    res.json({
      message: 'Prato encontrado',
      prato
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar prato', error: error.message });
  }
});

// Rotas administrativas (protegidas)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { nome, descricao, preco, categoria, ingredientes } = req.body;

    const prato = new Prato({
      nome,
      descricao,
      preco,
      categoria,
      ingredientes
    });

    await prato.save();

    res.status(201).json({
      message: 'Prato criado com sucesso',
      prato
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar prato', error: error.message });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const prato = await Prato.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!prato) {
      return res.status(404).json({ message: 'Prato não encontrado' });
    }

    res.json({
      message: 'Prato atualizado com sucesso',
      prato
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao atualizar prato', error: error.message });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const prato = await Prato.findByIdAndDelete(req.params.id);

    if (!prato) {
      return res.status(404).json({ message: 'Prato não encontrado' });
    }

    res.json({ message: 'Prato removido com sucesso' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao remover prato', error: error.message });
  }
});

module.exports = router;
