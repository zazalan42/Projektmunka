// Kosár kezelő végpontok (Zalán)
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { 
  getCartByUserId, 
  addToCartDB, 
  updateCartItemQuantity, 
  removeCartItem, 
  clearCartDB 
} = require('../db/cart');

// GET /api/cart - Felhasználó kosarának lekérése
router.get('/', authenticateToken, async (req, res) => {
  try {
    const items = await getCartByUserId(req.user.id);
    res.json(items);
  } catch (err) {
    console.error('[Hiba - GET /api/cart]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a kosarat' });
  }
});

// POST /api/cart - Termék kosárba helyezése
router.post('/', authenticateToken, async (req, res) => {
  const { termekId, mennyiseg = 1 } = req.body;
  if (!termekId) {
    return res.status(400).json({ error: 'Termék ID megadása kötelező!' });
  }

  try {
    const cartId = await addToCartDB(req.user.id, termekId, mennyiseg);
    res.status(201).json({ message: 'Termék kosárba téve!', cartId });
  } catch (err) {
    console.error('[Hiba - POST /api/cart]:', err);
    res.status(400).json({ error: err.message || 'Hiba a kosárba tételkor' });
  }
});

// PUT /api/cart/:id - Mennyiség módosítása
router.put('/:id', authenticateToken, async (req, res) => {
  const { mennyiseg } = req.body;
  try {
    await updateCartItemQuantity(req.params.id, req.user.id, mennyiseg);
    res.json({ message: 'Kosár frissítve!' });
  } catch (err) {
    console.error('[Hiba - PUT /api/cart/:id]:', err);
    res.status(400).json({ error: err.message || 'Hiba a módosításkor' });
  }
});

// DELETE /api/cart/:id - Tétel törlése
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await removeCartItem(req.params.id, req.user.id);
    res.json({ message: 'Tétel eltávolítva a kosárból' });
  } catch (err) {
    console.error('[Hiba - DELETE /api/cart/:id]:', err);
    res.status(500).json({ error: 'Hiba a tétel törlésekor' });
  }
});

module.exports = router;
