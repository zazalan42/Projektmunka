// Blog végpontok: publikus olvasás + védett létrehozás
const express = require('express');
const router = express.Router();
const { listPublished, getPublishedBySlug, createPost, getById } = require('../db/blog');
const { validateBlogPost } = require('../utils/blog');
const { authenticateToken } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/adminAuth');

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

// POST /api/blog - Új blogbejegyzés biztonságos mentése (Admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  const eredmeny = validateBlogPost(req.body);
  if (!eredmeny.ok) {
    return res.status(400).json({ error: eredmeny.error });
  }

  try {
    const id = await createPost(eredmeny.data, req.user.id);
    const post = await getById(id);
    res.status(201).json({ id, slug: post?.slug, post });
  } catch (err) {
    // Ha két kérés egyszerre ugyanazt a slug-ot kapta, az adatbázis visszautasítja a másodikat
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ilyen című bejegyzés már létezik, próbálj másik címet.' });
    }
    console.error('[Hiba - POST /api/blog]:', err);
    res.status(500).json({ error: 'Nem sikerült menteni a bejegyzést.' });
  }
});

// GET /api/blog/:slug - Egy közzétett bejegyzés a teljes tartalommal
router.get('/:slug', async (req, res) => {
  if (req.params.slug.length > 100) {
    return res.status(404).json({ error: 'A bejegyzés nem található.' });
  }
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
