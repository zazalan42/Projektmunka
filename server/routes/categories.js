// Kategóriák lekérése végpont (Zalán) - MySQL + helyi tartalékkal
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { isDbDown } = pool;
const { readLocalStore } = require('../db/seed-products');

// GET /api/categories - Varázsital kategóriák listázása
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM kategoriak ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    // A helyi tároló csak a leállt MySQL-t pótolja, a többi hiba valódi szerverhiba
    if (isDbDown(err)) return res.json(readLocalStore().categories || []);
    console.error('[Hiba - GET /api/categories]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a kategóriákat' });
  }
});

module.exports = router;
