// Kosár adatbázis műveletek (Boti)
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

// Tétel hozzáadása a kosárhoz
async function addToCartDB(userId, termekId, mennyiseg = 1) {
  // Megnézzük, van-e már a kosárban
  const [existing] = await pool.query(
    'SELECT id, mennyiseg FROM kosar_tetelek WHERE felhasznalo_id = ? AND termek_id = ?',
    [userId, termekId]
  );

  if (existing.length > 0) {
    const ujMennyiseg = existing[0].mennyiseg + mennyiseg;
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

// Mennyiség módosítása
async function updateCartItemQuantity(cartItemId, userId, mennyiseg) {
  if (mennyiseg <= 0) {
    return removeCartItem(cartItemId, userId);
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
