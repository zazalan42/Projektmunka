// Rendelések API végpontok (Zalán)
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { createOrderTransaction } = require('../db/orders');

// POST /api/orders - Rendelés leadása
router.post('/', authenticateToken, async (req, res) => {
  const { szallitasiCim, szamlazasiCim, items, vegosszeg } = req.body;

  if (!szallitasiCim || !items || items.length === 0) {
    return res.status(400).json({ error: 'Szállítási cím és legalább egy tétel kötelező!' });
  }

  try {
    const orderId = await createOrderTransaction(
      req.user.id,
      szallitasiCim,
      szamlazasiCim || szallitasiCim,
      items,
      vegosszeg
    );

    res.status(201).json({
      message: 'Rendelés sikeresen leadva!',
      orderId
    });
  } catch (err) {
    console.error('[Hiba - POST /api/orders]:', err);
    res.status(500).json({ error: 'Nem sikerült elmenteni a rendelést.' });
  }
});

module.exports = router;
