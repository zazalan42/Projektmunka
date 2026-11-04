// Publikus blog végpontok (bárki olvashatja, csak közzétett bejegyzések)
const express = require('express');
const router = express.Router();
const { listPublished, getPublishedBySlug } = require('../db/blog');

// GET /api/blog - Közzétett bejegyzések listája
router.get('/', async (req, res) => {
  try {
    const posts = await listPublished();
    res.json(posts);
  } catch (err) {
    console.error('[Hiba - GET /api/blog]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a bejegyzéseket.' });
  }
});

// GET /api/blog/:slug - Egy közzétett bejegyzés a teljes tartalommal
router.get('/:slug', async (req, res) => {
  try {
    const post = await getPublishedBySlug(req.params.slug);
    if (!post) {
      return res.status(404).json({ error: 'A bejegyzés nem található.' });
    }
    res.json(post);
  } catch (err) {
    console.error('[Hiba - GET /api/blog/:slug]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a bejegyzést.' });
  }
});

module.exports = router;
