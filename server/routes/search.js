// Élő keresési végpont termékekre és blog cikkekre (Zalán)
const express = require('express');
const router = express.Router();
const { searchProducts } = require('../db/products');
const { searchPublished } = require('../db/blog');

// GET /api/search?q=... - Élő keresés
router.get('/', async (req, res) => {
  // ?q[]=x esetén a q tömb lenne: csak szöveget fogadunk el, legfeljebb 100 karaktert
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  if (!q) {
    return res.json({ products: [], blogs: [] });
  }

  try {
    const products = await searchProducts(q);
    // Blog bejegyzések keresése az adatbázisban (csak a közzétettek)
    const blogs = await searchPublished(q);

    res.json({ products, blogs });
  } catch (err) {
    console.error('[Hiba - GET /api/search]:', err);
    res.status(500).json({ error: 'Keresési hiba történt' });
  }
});

module.exports = router;
