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
const { parseId, parseIntInRange } = require('../utils/validate');

// Egy tételből legfeljebb ennyi darab lehet a kosárban
const MAX_MENNYISEG = 999;

// Minden kosár végpont bejelentkezést igényel
router.use(authenticateToken);

// GET /api/cart - Felhasználó kosarának lekérése
router.get('/', async (req, res) => {
  try {
    const items = await getCartByUserId(req.user.id);
    res.json(items);
  } catch (err) {
    console.error('[Hiba - GET /api/cart]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a kosarat' });
  }
});

// POST /api/cart - Termék kosárba helyezése
router.post('/', async (req, res) => {
  const termekId = parseId(req.body?.termekId);
  const mennyiseg = parseIntInRange(req.body?.mennyiseg ?? 1, 1, MAX_MENNYISEG);
  if (!termekId) {
    return res.status(400).json({ error: 'Termék ID megadása kötelező!' });
  }
  if (!mennyiseg) {
    return res.status(400).json({ error: `A mennyiség 1 és ${MAX_MENNYISEG} közötti egész szám legyen!` });
  }

  try {
    const cartId = await addToCartDB(req.user.id, termekId, mennyiseg);
    res.status(201).json({ message: 'Termék kosárba téve!', cartId });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('[Hiba - POST /api/cart]:', err);
    res.status(500).json({ error: 'Hiba a kosárba tételkor' });
  }
});

// PUT /api/cart/:id - Mennyiség módosítása (0 esetén a tétel törlődik)
router.put('/:id', async (req, res) => {
  const cartItemId = parseId(req.params.id);
  const mennyiseg = parseIntInRange(req.body?.mennyiseg, 0, MAX_MENNYISEG);
  if (!cartItemId) {
    return res.status(404).json({ error: 'A tétel nem található a kosárban' });
  }
  if (mennyiseg === null) {
    return res.status(400).json({ error: `A mennyiség 0 és ${MAX_MENNYISEG} közötti egész szám legyen!` });
  }

  try {
    const talalt = await updateCartItemQuantity(cartItemId, req.user.id, mennyiseg);
    if (!talalt) {
      return res.status(404).json({ error: 'A tétel nem található a kosárban' });
    }
    res.json({ message: 'Kosár frissítve!' });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('[Hiba - PUT /api/cart/:id]:', err);
    res.status(500).json({ error: 'Hiba a módosításkor' });
  }
});

// DELETE /api/cart - A teljes kosár ürítése (rendelés után a kliens hívja)
router.delete('/', async (req, res) => {
  try {
    await clearCartDB(req.user.id);
    res.json({ message: 'Kosár kiürítve' });
  } catch (err) {
    console.error('[Hiba - DELETE /api/cart]:', err);
    res.status(500).json({ error: 'Hiba a kosár ürítésekor' });
  }
});

// DELETE /api/cart/:id - Tétel törlése
router.delete('/:id', async (req, res) => {
  const cartItemId = parseId(req.params.id);
  try {
    const talalt = cartItemId ? await removeCartItem(cartItemId, req.user.id) : false;
    if (!talalt) {
      return res.status(404).json({ error: 'A tétel nem található a kosárban' });
    }
    res.json({ message: 'Tétel eltávolítva a kosárból' });
  } catch (err) {
    console.error('[Hiba - DELETE /api/cart/:id]:', err);
    res.status(500).json({ error: 'Hiba a tétel törlésekor' });
  }
});

module.exports = router;
