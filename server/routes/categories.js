// Kategóriák lekérése végpont (Zalán)
const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/categories - Varázsital kategóriák listázása
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM kategoriak ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    console.error('[Hiba - GET /api/categories]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a kategóriákat' });
  }
});

module.exports = router;
