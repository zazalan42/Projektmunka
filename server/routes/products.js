// Termékek lekérdezése és CRUD útvonalak (Zalán & Boti)
const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deactivateProduct,
} = require('../db/products');
const { seedProducts } = require('../db/seed-products');
const { authenticateToken } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/adminAuth');
const { parseId, parseIntInRange, cleanString } = require('../utils/validate');

const MAX_AR = 1000000;
const MAX_KESZLET = 1000000;

// Termék adatainak ellenőrzése. Új terméknél (reszleges = false) a név és az ár kötelező,
// módosításnál a hiányzó mezők változatlanok maradnak.
function validateProduct(body, reszleges) {
  const adat = {};
  const b = body || {};

  if (b.nev !== undefined || !reszleges) {
    adat.nev = cleanString(b.nev, 150);
    if (adat.nev === null) return { error: 'A név 1 és 150 karakter közötti legyen!' };
  }
  if (b.leiras !== undefined && b.leiras !== null) {
    adat.leiras = cleanString(b.leiras, 5000, { kotelezo: false });
    if (adat.leiras === null) return { error: 'A leírás legfeljebb 5000 karakter lehet!' };
  }
  if (b.ar !== undefined || !reszleges) {
    adat.ar = parseIntInRange(b.ar, 1, MAX_AR);
    if (adat.ar === null) return { error: `Az ár 1 és ${MAX_AR} közötti egész szám legyen!` };
  }
  if (b.keszlet_db !== undefined && b.keszlet_db !== null) {
    adat.keszlet_db = parseIntInRange(b.keszlet_db, 0, MAX_KESZLET);
    if (adat.keszlet_db === null) return { error: `A készlet 0 és ${MAX_KESZLET} közötti egész szám legyen!` };
  }
  if (b.kategoria_id !== undefined && b.kategoria_id !== null && b.kategoria_id !== '') {
    adat.kategoria_id = parseId(b.kategoria_id);
    if (adat.kategoria_id === null) return { error: 'Érvénytelen kategória!' };
  }
  if (b.aktiv !== undefined && b.aktiv !== null) {
    if (![0, 1, true, false, '0', '1'].includes(b.aktiv)) return { error: 'Az aktív mező 0 vagy 1 lehet!' };
    adat.aktiv = Number(b.aktiv === true || b.aktiv === 1 || b.aktiv === '1');
  }
  if (!reszleges && b.kep_url) {
    const kep = cleanString(b.kep_url, 255);
    if (kep === null || !(kep.startsWith('https://') || kep.startsWith('/uploads/'))) {
      return { error: 'A kép címe csak https:// vagy /uploads/ kezdetű lehet (max. 255 karakter)!' };
    }
    adat.kep_url = kep;
  }
  return { data: adat };
}

// GET /api/products - Termékek listázása
router.get('/', async (req, res) => {
  // Hiányzó vagy érvénytelen kategóriánál (null) az összes termék jön
  const categoryId = parseId(req.query.category);
  try {
    const products = await getAllProducts(categoryId);
    res.json(products);
  } catch (err) {
    console.error('[Hiba - GET /api/products]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a termékeket' });
  }
});

// POST /api/products/seed - 15 részletes varázsital betöltése az adatbázisba (Admin)
// Felülírja a minta termékek árát és készletét, ezért csak admin futtathatja
router.post('/seed', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await seedProducts();
    res.status(201).json({
      message: `${result.count} varázsital sikeresen betöltve az adatbázisba!`,
      ...result,
    });
  } catch (err) {
    console.error('[Hiba - POST /api/products/seed]:', err);
    res.status(500).json({ error: 'Hiba a minta varázsitalok betöltésekor' });
  }
});

// GET /api/products/:id - Egyedi termék
router.get('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Nincs ilyen termék' });
  try {
    const product = await getProductById(id);
    if (!product) return res.status(404).json({ error: 'Nincs ilyen termék' });
    res.json(product);
  } catch (err) {
    console.error('[Hiba - GET /api/products/:id]:', err);
    res.status(500).json({ error: 'Hiba a termék lekérésekor' });
  }
});

// POST /api/products - Új varázsital felvétele (Admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  const eredmeny = validateProduct(req.body, false);
  if (eredmeny.error) {
    return res.status(400).json({ error: eredmeny.error });
  }

  try {
    const newId = await createProduct(eredmeny.data);
    res.status(201).json({ message: 'Új varázsital sikeresen rögzítve!', id: newId });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ error: 'Nincs ilyen kategória!' });
    }
    console.error('[Hiba - POST /api/products]:', err);
    res.status(500).json({ error: 'Nem sikerült felvenni a terméket' });
  }
});

// PUT /api/products/:id - Varázsital szerkesztése (Admin)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Nincs ilyen termék' });

  const eredmeny = validateProduct(req.body, true);
  if (eredmeny.error) {
    return res.status(400).json({ error: eredmeny.error });
  }

  try {
    const talalt = await updateProduct(id, eredmeny.data);
    if (!talalt) return res.status(404).json({ error: 'Nincs ilyen termék' });
    res.json({ message: 'Termék sikeresen frissítve!' });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ error: 'Nincs ilyen kategória!' });
    }
    console.error('[Hiba - PUT /api/products/:id]:', err);
    res.status(500).json({ error: 'Hiba a termék módosításakor' });
  }
});

// DELETE /api/products/:id - Termék deaktiválása (Soft delete)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Nincs ilyen termék' });
  try {
    const talalt = await deactivateProduct(id);
    if (!talalt) return res.status(404).json({ error: 'Nincs ilyen termék' });
    res.json({ message: 'Termék sikeresen inaktiválva!' });
  } catch (err) {
    console.error('[Hiba - DELETE /api/products/:id]:', err);
    res.status(500).json({ error: 'Nem sikerült inaktiválni a terméket' });
  }
});

module.exports = router;
