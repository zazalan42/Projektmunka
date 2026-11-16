// Termék adatbázis lekérdezések (Boti) - MySQL + Helyi JSON tároló tartalékkal
const pool = require('../db');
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
    const store = readLocalStore();
    return store.products.find((p) => Number(p.id) === Number(id) && p.aktiv !== 0) || null;
  }
}

// Termékek keresése név és leírás alapján SQL LIKE-kal
async function searchProducts(searchTerm) {
  const pattern = `%${searchTerm}%`;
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

// Termék módosítása (MySQL + helyi tároló)
async function updateProduct(id, { nev, leiras, ar, keszlet_db, aktiv, kategoria_id }) {
  try {
    await pool.query(
      'UPDATE termekek SET nev = ?, leiras = ?, ar = ?, keszlet_db = ?, aktiv = ?, kategoria_id = ? WHERE id = ?',
      [nev, leiras, ar, keszlet_db, aktiv !== undefined ? aktiv : 1, kategoria_id, id]
    );
  } catch (err) {
    const store = readLocalStore();
    const catId = kategoria_id ? parseInt(kategoria_id, 10) : 2;
    const catObj = SEED_CATEGORIES.find((c) => c.id === catId);
    store.products = store.products.map((p) =>
      Number(p.id) === Number(id)
        ? {
            ...p,
            nev: nev ?? p.nev,
            leiras: leiras ?? p.leiras,
            ar: ar !== undefined ? parseInt(ar, 10) : p.ar,
            keszlet_db: keszlet_db !== undefined ? parseInt(keszlet_db, 10) : p.keszlet_db,
            aktiv: aktiv !== undefined ? aktiv : p.aktiv,
            kategoria_id: catId,
            kategoria_nev: catObj ? catObj.nev : p.kategoria_nev,
          }
        : p
    );
    writeLocalStore(store);
  }
}

// Termék inaktiválása
async function deactivateProduct(id) {
  try {
    await pool.query('UPDATE termekek SET aktiv = 0 WHERE id = ?', [id]);
  } catch (err) {
    const store = readLocalStore();
    store.products = store.products.map((p) => (Number(p.id) === Number(id) ? { ...p, aktiv: 0 } : p));
    writeLocalStore(store);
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
