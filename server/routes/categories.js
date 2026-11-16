// Kategóriák lekérése végpont (Zalán) - MySQL + helyi tartalékkal
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { readLocalStore } = require('../db/seed-products');

// GET /api/categories - Varázsital kategóriák listázása
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM kategoriak ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    const store = readLocalStore();
    res.json(store.categories || []);
  }
});

module.exports = router;
