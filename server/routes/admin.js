// Adminisztrációs útvonalak (Zalán)
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/adminAuth');
const { getAllOrdersAdmin, updateOrderStatus } = require('../db/orders');
const { listAll, getById, createPost, updatePost, deletePost } = require('../db/blog');
const { seedProducts } = require('../db/seed-products');
const { validateBlogPost, isAllowedImage, detectImageType } = require('../utils/blog');
const { parseId } = require('../utils/validate');

// Feltöltött képek mappája (a szerver indulásakor jön létre)
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

// Képfeltöltés: a fájl a memóriába kerül, 5 MB-nál nagyobbat nem fogadunk el
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

// Minden végpont védett: csak bejelentkezett admin érheti el
router.use(authenticateToken, requireAdmin);

// POST /api/admin/seed-products - 15 részletes varázsital betöltése (Admin gombhoz)
router.post('/seed-products', async (req, res) => {
  try {
    const result = await seedProducts();
    res.status(201).json({
      message: `${result.count} varázsital sikeresen betöltve az adatbázisba!`,
      ...result,
    });
  } catch (err) {
    console.error('[Hiba - POST /api/admin/seed-products]:', err);
    res.status(500).json({ error: 'Nem sikerült betölteni a minta varázsitalokat.' });
  }
});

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

// PUT /api/admin/orders/:id/status - Rendelés státusz módosítása (törléskor a készlet visszakerül)
router.put('/orders/:id/status', async (req, res) => {
  const orderId = parseId(req.params.id);
  const { statusz } = req.body || {};
  if (!orderId) {
    return res.status(404).json({ error: 'A rendelés nem található.' });
  }
  if (!statusz || typeof statusz !== 'string') {
    return res.status(400).json({ error: 'Státusz megadása kötelező!' });
  }

  try {
    const saved = await updateOrderStatus(orderId, statusz);
    res.json({ message: `Rendelés #${orderId} státusza sikeresen módosítva: ${saved}`, statusz: saved });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('[Hiba - PUT /api/admin/orders/:id/status]:', err);
    res.status(500).json({ error: 'Hiba a státusz módosításakor' });
  }
});

// ---------- Blog végpontok ----------

// GET /api/admin/blog - Az összes bejegyzés (piszkozat is)
router.get('/blog', async (req, res) => {
  try {
    const posts = await listAll();
    res.json(posts);
  } catch (err) {
    console.error('[Hiba - GET /api/admin/blog]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a bejegyzéseket.' });
  }
});

// POST /api/admin/blog/upload - Kép feltöltése (a /blog/:id útvonalak előtt kell lennie!)
router.post('/blog/upload', (req, res) => {
  // A multer-t itt hívjuk meg, hogy a hibáit mi tudjuk kezelni
  upload.single('kep')(req, res, async (uploadErr) => {
    if (uploadErr) {
      if (uploadErr.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'A kép legfeljebb 5 MB lehet.' });
      }
      console.error('[Hiba - POST /api/admin/blog/upload]:', uploadErr);
      return res.status(400).json({ error: 'A kép feltöltése nem sikerült.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Nincs kiválasztott kép.' });
    }

    // Csak png, jpg, webp és gif kép mehet fel
    if (!isAllowedImage(req.file.mimetype, req.file.originalname)) {
      return res.status(400).json({ error: 'Csak png, jpg, webp és gif kép tölthető fel.' });
    }

    // A fájl tartalmát is megnézzük: a névre és a típusra a kliens bármit írhat
    const kepTipus = detectImageType(req.file.buffer);
    if (kepTipus === null) {
      return res.status(400).json({ error: 'Csak png, jpg, webp és gif kép tölthető fel.' });
    }

    try {
      // A fájlnevet mi generáljuk: időbélyeg + 16 véletlen hex karakter + a felismert típus kiterjesztése
      const fajlNev = Date.now() + '-' + crypto.randomBytes(8).toString('hex') + '.' + kepTipus;

      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      await fs.promises.writeFile(path.join(UPLOADS_DIR, fajlNev), req.file.buffer);

      res.json({ url: '/uploads/' + fajlNev });
    } catch (err) {
      console.error('[Hiba - POST /api/admin/blog/upload]:', err);
      res.status(500).json({ error: 'A kép mentése nem sikerült.' });
    }
  });
});

// GET /api/admin/blog/:id - Egy bejegyzés szerkesztéshez
router.get('/blog/:id', async (req, res) => {
  try {
    const id = parseId(req.params.id);
    const post = id ? await getById(id) : null;
    if (!post) {
      return res.status(404).json({ error: 'A bejegyzés nem található.' });
    }
    res.json(post);
  } catch (err) {
    console.error('[Hiba - GET /api/admin/blog/:id]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a bejegyzést.' });
  }
});

// POST /api/admin/blog - Új bejegyzés létrehozása
router.post('/blog', async (req, res) => {
  const eredmeny = validateBlogPost(req.body);
  if (!eredmeny.ok) {
    return res.status(400).json({ error: eredmeny.error });
  }

  try {
    const id = await createPost(eredmeny.data, req.user.id);
    const post = await getById(id);
    res.status(201).json({ id: id, slug: post.slug });
  } catch (err) {
    // Ha két kérés egyszerre ugyanazt a slug-ot kapta, az adatbázis visszautasítja a másodikat
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ilyen című bejegyzés már létezik, próbálj másik címet.' });
    }
    console.error('[Hiba - POST /api/admin/blog]:', err);
    res.status(500).json({ error: 'Nem sikerült menteni a bejegyzést.' });
  }
});

// PUT /api/admin/blog/:id - Bejegyzés módosítása
router.put('/blog/:id', async (req, res) => {
  const id = parseId(req.params.id);

  try {
    const letezo = id ? await getById(id) : null;
    if (!letezo) {
      return res.status(404).json({ error: 'A bejegyzés nem található.' });
    }

    const eredmeny = validateBlogPost(req.body);
    if (!eredmeny.ok) {
      return res.status(400).json({ error: eredmeny.error });
    }

    await updatePost(id, eredmeny.data);
    res.json({ message: 'A bejegyzés mentve.' });
  } catch (err) {
    console.error('[Hiba - PUT /api/admin/blog/:id]:', err);
    res.status(500).json({ error: 'Nem sikerült menteni a bejegyzést.' });
  }
});

// DELETE /api/admin/blog/:id - Bejegyzés törlése
router.delete('/blog/:id', async (req, res) => {
  const id = parseId(req.params.id);
  try {
    const talalt = id ? await deletePost(id) : false;
    if (!talalt) {
      return res.status(404).json({ error: 'A bejegyzés nem található.' });
    }
    res.json({ message: 'A bejegyzés törölve.' });
  } catch (err) {
    console.error('[Hiba - DELETE /api/admin/blog/:id]:', err);
    res.status(500).json({ error: 'Nem sikerült törölni a bejegyzést.' });
  }
});

module.exports = router;
