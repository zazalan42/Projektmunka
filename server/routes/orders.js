// Rendelések API végpontok (Zalán) - Saját rendelések lekérdezésével
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { createOrderTransaction, getOrdersByUserId } = require('../db/orders');

// POST /api/orders - Rendelés leadása
router.post('/', authenticateToken, async (req, res) => {
  const { szallitasiCim, szamlazasiCim, items, vegosszeg } = req.body;

  if (!szallitasiCim || !items || items.length === 0) {
    return res.status(400).json({ error: 'Szállítási cím és tételek szükségesek!' });
  }

  try {
    const orderId = await createOrderTransaction(
      req.user.id,
      szallitasiCim,
      szamlazasiCim || szallitasiCim,
      items,
      vegosszeg
    );

    res.status(201).json({ message: 'Rendelés rögzítve!', orderId });
  } catch (err) {
    console.error('[Hiba - POST /api/orders]:', err);
    res.status(500).json({ error: 'Hiba a rendelés tranzakció során.' });
  }
});

// GET /api/orders/my-orders - Saját korábbi rendelések listázása
router.get('/my-orders', authenticateToken, async (req, res) => {
  try {
    const orders = await getOrdersByUserId(req.user.id);
    res.json(orders);
  } catch (err) {
    console.error('[Hiba - GET /api/orders/my-orders]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a saját rendeléseket.' });
  }
});

module.exports = router;
