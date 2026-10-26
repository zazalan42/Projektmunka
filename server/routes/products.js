// Termékek lekérdezése és CRUD útvonalak (Zalán & Boti)
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { getAllProducts, getProductById } = require('../db/products');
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
    const [result] = await pool.query(
      'INSERT INTO termekek (nev, leiras, ar, keszlet_db, kategoria_id, aktiv) VALUES (?, ?, ?, ?, ?, 1)',
      [nev, leiras || '', parseInt(ar, 10), parseInt(keszlet_db, 10) || 0, kategoria_id || null]
    );
    const newId = result.insertId;

    if (kep_url) {
      await pool.query('INSERT INTO termekkepek (termek_id, kep_url, sorrend) VALUES (?, ?, 1)', [newId, kep_url]);
    }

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
    await pool.query(
      'UPDATE termekek SET nev = ?, leiras = ?, ar = ?, keszlet_db = ?, aktiv = ?, kategoria_id = ? WHERE id = ?',
      [nev, leiras, ar, keszlet_db, aktiv !== undefined ? aktiv : 1, kategoria_id, req.params.id]
    );
    res.json({ message: 'Termék sikeresen frissítve!' });
  } catch (err) {
    console.error('[Hiba - PUT /api/products/:id]:', err);
    res.status(500).json({ error: 'Hiba a termék módosításakor' });
  }
});

// DELETE /api/products/:id - Termék deaktiválása (Soft delete)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await pool.query('UPDATE termekek SET aktiv = 0 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Termék sikeresen inaktiválva!' });
  } catch (err) {
    console.error('[Hiba - DELETE /api/products/:id]:', err);
    res.status(500).json({ error: 'Nem sikerült inaktiválni a terméket' });
  }
});

module.exports = router;
