// Termékek lekérdezése és CRUD útvonalak (Zalán & Boti)
const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deactivateProduct,
} = require('../db/products');
const { seedProducts } = require('../db/seed-products');
const { authenticateToken } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/adminAuth');

// GET /api/products - Termékek listázása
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

// POST /api/products/seed - 15 részletes varázsital betöltése az adatbázisba
router.post('/seed', async (req, res) => {
  try {
    const result = await seedProducts();
    res.status(201).json({
      message: `${result.count} varázsital sikeresen betöltve az adatbázisba!`,
      ...result,
    });
  } catch (err) {
    console.error('[Hiba - POST /api/products/seed]:', err);
    res.status(500).json({ error: 'Hiba a minta varázsitalok betöltésekor' });
  }
});

// GET /api/products/:id - Egyedi termék
router.get('/:id', async (req, res) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Nincs ilyen termék' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Hiba a termék lekérésekor' });
  }
});

// POST /api/products - Új varázsital felvétele (Admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  const { nev, leiras, ar, keszlet_db, kategoria_id, kep_url } = req.body;

  if (!nev || !ar) {
    return res.status(400).json({ error: 'Név és ár megadása kötelező!' });
  }

  try {
    const newId = await createProduct({ nev, leiras, ar, keszlet_db, kategoria_id, kep_url });
    res.status(201).json({ message: 'Új varázsital sikeresen rögzítve!', id: newId });
  } catch (err) {
    console.error('[Hiba - POST /api/products]:', err);
    res.status(500).json({ error: 'Nem sikerült felvenni a terméket' });
  }
});

// PUT /api/products/:id - Varázsital szerkesztése (Admin)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { nev, leiras, ar, keszlet_db, aktiv, kategoria_id } = req.body;
  try {
    await updateProduct(req.params.id, { nev, leiras, ar, keszlet_db, aktiv, kategoria_id });
    res.json({ message: 'Termék sikeresen frissítve!' });
  } catch (err) {
    console.error('[Hiba - PUT /api/products/:id]:', err);
    res.status(500).json({ error: 'Hiba a termék módosításakor' });
  }
});

// DELETE /api/products/:id - Termék deaktiválása (Soft delete)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await deactivateProduct(req.params.id);
    res.json({ message: 'Termék sikeresen inaktiválva!' });
  } catch (err) {
    console.error('[Hiba - DELETE /api/products/:id]:', err);
    res.status(500).json({ error: 'Nem sikerült inaktiválni a terméket' });
  }
});

module.exports = router;
