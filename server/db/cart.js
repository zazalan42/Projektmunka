// Kosár adatbázis műveletek (Boti) - Készlet és árellenőrzéssel kiegészítve
const pool = require('../db');

// Felhasználó kosarának lekérése
async function getCartByUserId(userId) {
  const query = `
    SELECT 
      k.id, k.felhasznalo_id, k.termek_id, k.mennyiseg,
      t.nev, t.ar, t.keszlet_db,
      COALESCE(MIN(tk.kep_url), '') AS kep_url
    FROM kosar_tetelek k
    JOIN termekek t ON k.termek_id = t.id
    LEFT JOIN termekkepek tk ON t.id = tk.termek_id
    WHERE k.felhasznalo_id = ?
    GROUP BY k.id
  `;
  const [rows] = await pool.query(query, [userId]);
  return rows;
}

// Tétel hozzáadása készletellenőrzéssel
async function addToCartDB(userId, termekId, mennyiseg = 1) {
  // 1. Termék ellenőrzése és készlet lekérése
  const [products] = await pool.query('SELECT ar, keszlet_db, aktiv FROM termekek WHERE id = ?', [termekId]);
  if (products.length === 0 || products[0].aktiv === 0) {
    throw new Error('A termék jelenleg nem elérhető!');
  }

  const product = products[0];

  // 2. Kosárban meglévő mennyiség vizsgálata
  const [existing] = await pool.query(
    'SELECT id, mennyiseg FROM kosar_tetelek WHERE felhasznalo_id = ? AND termek_id = ?',
    [userId, termekId]
  );

  const jelenlegiMennyiseg = existing.length > 0 ? existing[0].mennyiseg : 0;
  const ujMennyiseg = jelenlegiMennyiseg + mennyiseg;

  if (ujMennyiseg > product.keszlet_db) {
    throw new Error(`Sajnos nincs ennyi készleten! Maximum elérhető: ${product.keszlet_db} db`);
  }

  if (existing.length > 0) {
    await pool.query('UPDATE kosar_tetelek SET mennyiseg = ? WHERE id = ?', [ujMennyiseg, existing[0].id]);
    return existing[0].id;
  } else {
    const [result] = await pool.query(
      'INSERT INTO kosar_tetelek (felhasznalo_id, termek_id, mennyiseg) VALUES (?, ?, ?)',
      [userId, termekId, mennyiseg]
    );
    return result.insertId;
  }
}

// Mennyiség módosítása készletkorláttal
async function updateCartItemQuantity(cartItemId, userId, mennyiseg) {
  if (mennyiseg <= 0) {
    return removeCartItem(cartItemId, userId);
  }

  // Készlet ellenőrzése
  const [cartRows] = await pool.query('SELECT termek_id FROM kosar_tetelek WHERE id = ? AND felhasznalo_id = ?', [cartItemId, userId]);
  if (cartRows.length === 0) return;

  const [products] = await pool.query('SELECT keszlet_db FROM termekek WHERE id = ?', [cartRows[0].termek_id]);
  if (products.length > 0 && mennyiseg > products[0].keszlet_db) {
    throw new Error(`Készlethiány! Csak ${products[0].keszlet_db} db áll rendelkezésre.`);
  }

  await pool.query('UPDATE kosar_tetelek SET mennyiseg = ? WHERE id = ? AND felhasznalo_id = ?', [mennyiseg, cartItemId, userId]);
}

// Tétel törlése a kosárból
async function removeCartItem(cartItemId, userId) {
  await pool.query('DELETE FROM kosar_tetelek WHERE id = ? AND felhasznalo_id = ?', [cartItemId, userId]);
}

// Teljes kosár ürítése
async function clearCartDB(userId) {
  await pool.query('DELETE FROM kosar_tetelek WHERE felhasznalo_id = ?', [userId]);
}

module.exports = {
  getCartByUserId,
  addToCartDB,
  updateCartItemQuantity,
  removeCartItem,
  clearCartDB
};
