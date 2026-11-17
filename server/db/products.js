// Termék adatbázis lekérdezések (Boti) - MySQL + Helyi JSON tároló tartalékkal
const pool = require('../db');
const { isDbDown } = pool;
const { readLocalStore, writeLocalStore, SEED_CATEGORIES } = require('./seed-products');

// Termékek lekérése JOIN segítségével a képekkel és kategóriával
async function getAllProducts(categoryId = null) {
  let query = `
    SELECT 
      t.id, t.nev, t.leiras, t.ar, t.keszlet_db, t.aktiv, t.kategoria_id,
      k.nev AS kategoria_nev,
      COALESCE(MIN(tk.kep_url), '') AS kep_url
    FROM termekek t
    LEFT JOIN kategoriak k ON t.kategoria_id = k.id
    LEFT JOIN termekkepek tk ON t.id = tk.termek_id
    WHERE t.aktiv = 1
  `;
  const params = [];

  if (categoryId) {
    query += ' AND t.kategoria_id = ?';
    params.push(categoryId);
  }

  query += ' GROUP BY t.id ORDER BY t.id ASC';

  try {
    const [rows] = await pool.query(query, params);
    return rows;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    // Ha a MySQL szerver nem fut, a helyi tárolóból szolgáljuk ki a termékeket
    const store = readLocalStore();
    return store.products
      .filter((p) => p.aktiv !== 0 && (!categoryId || Number(p.kategoria_id) === Number(categoryId)))
      .sort((a, b) => a.id - b.id);
  }
}

// Egyedi termék lekérése
async function getProductById(id) {
  const query = `
    SELECT 
      t.id, t.nev, t.leiras, t.ar, t.keszlet_db, t.aktiv, t.kategoria_id,
      k.nev AS kategoria_nev,
      COALESCE(MIN(tk.kep_url), '') AS kep_url
    FROM termekek t
    LEFT JOIN kategoriak k ON t.kategoria_id = k.id
    LEFT JOIN termekkepek tk ON t.id = tk.termek_id
    WHERE t.id = ? AND t.aktiv = 1
    GROUP BY t.id
  `;
  try {
    const [rows] = await pool.query(query, [id]);
    return rows[0] || null;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    return store.products.find((p) => Number(p.id) === Number(id) && p.aktiv !== 0) || null;
  }
}

// Termékek keresése név és leírás alapján SQL LIKE-kal
async function searchProducts(searchTerm) {
  // A LIKE helyettesítő karaktereit (% és _) szó szerint keressük
  const pattern = '%' + String(searchTerm || '').replace(/[\\%_]/g, '\\$&') + '%';
  const query = `
    SELECT 
      t.id, t.nev, t.leiras, t.ar, t.keszlet_db,
      k.nev AS kategoria_nev,
      COALESCE(MIN(tk.kep_url), '') AS kep_url
    FROM termekek t
    LEFT JOIN kategoriak k ON t.kategoria_id = k.id
    LEFT JOIN termekkepek tk ON t.id = tk.termek_id
    WHERE t.aktiv = 1 AND (t.nev LIKE ? OR t.leiras LIKE ?)
    GROUP BY t.id
    LIMIT 10
  `;
  try {
    const [rows] = await pool.query(query, [pattern, pattern]);
    return rows;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const q = String(searchTerm || '').toLowerCase();
    const store = readLocalStore();
    return store.products
      .filter(
        (p) =>
          p.aktiv !== 0 &&
          (p.nev.toLowerCase().includes(q) || (p.leiras && p.leiras.toLowerCase().includes(q)))
      )
      .slice(0, 10);
  }
}

// Új termék létrehozása (MySQL + helyi tároló)
async function createProduct({ nev, leiras, ar, keszlet_db, kategoria_id, kep_url }) {
  const parsedPrice = parseInt(ar, 10);
  const parsedStock = parseInt(keszlet_db, 10) || 0;
  const catId = kategoria_id ? parseInt(kategoria_id, 10) : 2;
  const catObj = SEED_CATEGORIES.find((c) => c.id === catId) || SEED_CATEGORIES[1];

  try {
    const [result] = await pool.query(
      'INSERT INTO termekek (nev, leiras, ar, keszlet_db, kategoria_id, aktiv) VALUES (?, ?, ?, ?, ?, 1)',
      [nev, leiras || '', parsedPrice, parsedStock, catId]
    );
    const newId = result.insertId;
    if (kep_url) {
      await pool.query('INSERT INTO termekkepek (termek_id, kep_url, sorrend) VALUES (?, ?, 1)', [newId, kep_url]);
    }
    return newId;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const maxId = store.products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
    const newId = maxId + 1;
    store.products.push({
      id: newId,
      nev,
      leiras: leiras || '',
      ar: parsedPrice,
      keszlet_db: parsedStock,
      aktiv: 1,
      kategoria_id: catId,
      kategoria_nev: catObj.nev,
      kep_url: kep_url || '',
    });
    writeLocalStore(store);
    return newId;
  }
}

// Termék módosítása (MySQL + helyi tároló). A meg nem adott mezők a régi értéküket tartják meg.
// Igaz, ha a termék létezett.
async function updateProduct(id, { nev, leiras, ar, keszlet_db, aktiv, kategoria_id }) {
  try {
    const [result] = await pool.query(
      `UPDATE termekek SET
         nev = COALESCE(?, nev),
         leiras = COALESCE(?, leiras),
         ar = COALESCE(?, ar),
         keszlet_db = COALESCE(?, keszlet_db),
         aktiv = COALESCE(?, aktiv),
         kategoria_id = COALESCE(?, kategoria_id)
       WHERE id = ?`,
      [
        nev ?? null,
        leiras ?? null,
        ar ?? null,
        keszlet_db ?? null,
        aktiv ?? null,
        kategoria_id ?? null,
        id,
      ]
    );
    return result.affectedRows > 0;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    let talalt = false;
    store.products = store.products.map((p) => {
      if (Number(p.id) !== Number(id)) return p;
      talalt = true;
      const catId = kategoria_id ?? p.kategoria_id;
      const catObj = SEED_CATEGORIES.find((c) => c.id === Number(catId));
      return {
        ...p,
        nev: nev ?? p.nev,
        leiras: leiras ?? p.leiras,
        ar: ar ?? p.ar,
        keszlet_db: keszlet_db ?? p.keszlet_db,
        aktiv: aktiv ?? p.aktiv,
        kategoria_id: catId,
        kategoria_nev: catObj ? catObj.nev : p.kategoria_nev,
      };
    });
    writeLocalStore(store);
    return talalt;
  }
}

// Termék inaktiválása. Igaz, ha a termék létezett.
async function deactivateProduct(id) {
  try {
    const [result] = await pool.query('UPDATE termekek SET aktiv = 0 WHERE id = ?', [id]);
    return result.affectedRows > 0;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const talalt = store.products.some((p) => Number(p.id) === Number(id));
    store.products = store.products.map((p) => (Number(p.id) === Number(id) ? { ...p, aktiv: 0 } : p));
    writeLocalStore(store);
    return talalt;
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  searchProducts,
  createProduct,
  updateProduct,
  deactivateProduct,
};
