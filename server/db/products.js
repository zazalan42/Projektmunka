// Termék adatbázis lekérdezések (Boti) - LIKE keresővel bővítve
const pool = require('../db');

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

  const [rows] = await pool.query(query, params);
  return rows;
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
  const [rows] = await pool.query(query, [id]);
  return rows[0] || null;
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
  const [rows] = await pool.query(query, [pattern, pattern]);
  return rows;
}

module.exports = {
  getAllProducts,
  getProductById,
  searchProducts
};
