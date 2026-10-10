// Élő keresési végpont termékekre és blog cikkekre (Zalán)
const express = require('express');
const router = express.Router();
const { searchProducts } = require('../db/products');

// Beégetett blog bejegyzések listája a kereséshez
const DEMO_BLOGS = [
  {
    id: 1,
    cim: 'Hogyan főzzünk tökéletes manafőzetet teliholdkor?',
    kivonat: 'A telihold hatása az éteri kristályok oldódási sebességére és a mana tartósságára.'
  },
  {
    id: 2,
    cim: 'Sárkánypikkely olajozás: Az acélvért karbantartása',
    kivonat: 'Tűzállóság és tartósság fokozása különleges olajakkal kovácsolás után.'
  },
  {
    id: 3,
    cim: 'Éjjellátó füvek gyűjtése a Ködhegységben',
    kivonat: 'Melyik növény adja a legtisztább látást a legsötétebb kriptákban.'
  }
];

// GET /api/search?q=... - Élő keresés
router.get('/', async (req, res) => {
  const q = req.query.q || '';
  if (!q.trim()) {
    return res.json({ products: [], blogs: [] });
  }

  try {
    const products = await searchProducts(q);
    const lowerQuery = q.toLowerCase();
    const blogs = DEMO_BLOGS.filter(b => 
      b.cim.toLowerCase().includes(lowerQuery) || b.kivonat.toLowerCase().includes(lowerQuery)
    );

    res.json({ products, blogs });
  } catch (err) {
    console.error('[Hiba - GET /api/search]:', err);
    res.status(500).json({ error: 'Keresési hiba történt' });
  }
});

module.exports = router;
