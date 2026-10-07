// Termékek lekérdezése útvonalak (Zalán)
const express = require('express');
const router = express.Router();
const { getAllProducts, getProductById } = require('../db/products');

// GET /api/products - Termékek listázása (opcionális ?category= filterrel)
router.get('/', async (req, res) => {
  const categoryId = req.query.category ? parseInt(req.query.category, 10) : null;
  try {
    const products = await getAllProducts(categoryId);
    res.json(products);
  } catch (err) {
    console.error('[Hiba - GET /api/products]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a termékeket' });
  }
});

// GET /api/products/:id - Egyedi termék lekérése
router.get('/:id', async (req, res) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'A keresett termék nem található' });
    }
    res.json(product);
  } catch (err) {
    console.error('[Hiba - GET /api/products/:id]:', err);
    res.status(500).json({ error: 'Hiba a termék lekérésekor' });
  }
});

module.exports = router;
