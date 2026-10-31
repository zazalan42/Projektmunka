// Adminisztrációs útvonalak (Zalán)
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/adminAuth');
const { getAllOrdersAdmin, updateOrderStatus } = require('../db/orders');

// Minden végpont védett: csak bejelentkezett admin érheti el
router.use(authenticateToken, requireAdmin);

// GET /api/admin/orders - Összes rendelés listázása
router.get('/orders', async (req, res) => {
  try {
    const orders = await getAllOrdersAdmin();
    res.json(orders);
  } catch (err) {
    console.error('[Hiba - GET /api/admin/orders]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a rendeléseket' });
  }
});

// PUT /api/admin/orders/:id/status - Rendelés státusz módosítása
router.put('/orders/:id/status', async (req, res) => {
  const { statusz } = req.body;
  if (!statusz) {
    return res.status(400).json({ error: 'Státusz megadása kötelező!' });
  }

  try {
    await updateOrderStatus(req.params.id, statusz);
    res.json({ message: `Rendelés #${req.params.id} státusza sikeresen módosítva: ${statusz}` });
  } catch (err) {
    console.error('[Hiba - PUT /api/admin/orders/:id/status]:', err);
    res.status(400).json({ error: err.message || 'Hiba a státusz módosításakor' });
  }
});

module.exports = router;
