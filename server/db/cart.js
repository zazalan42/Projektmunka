// Kosár adatbázis műveletek (Boti) - MySQL + helyi tartalékkal
const pool = require('../db');
const { isDbDown } = pool;
const { readLocalStore, writeLocalStore } = require('./seed-products');
const { MAX_ID } = require('../utils/validate');

// Felhasználónak szóló hiba HTTP státuszkóddal (a route ezt küldi vissza)
function userError(uzenet, status) {
  return Object.assign(new Error(uzenet), { status });
}

// Felhasználó kosarának lekérése
async function getCartByUserId(userId) {
  const query = `
    SELECT 
      k.id, k.felhasznalo_id, k.termek_id, k.mennyiseg,
      t.nev, t.ar, t.keszlet_db, k2.nev AS kategoria_nev,
      COALESCE(MIN(tk.kep_url), '') AS kep_url
    FROM kosar_tetelek k
    JOIN termekek t ON k.termek_id = t.id
    LEFT JOIN kategoriak k2 ON t.kategoria_id = k2.id
    LEFT JOIN termekkepek tk ON t.id = tk.termek_id
    WHERE k.felhasznalo_id = ?
    GROUP BY k.id
  `;
  try {
    const [rows] = await pool.query(query, [userId]);
    return rows;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const cart = store.cart || [];
    return cart
      .filter((c) => Number(c.felhasznalo_id) === Number(userId))
      .map((c) => {
        const prod = store.products.find((p) => Number(p.id) === Number(c.termek_id));
        if (!prod) return null;
        return {
          id: c.id,
          felhasznalo_id: c.felhasznalo_id,
          termek_id: c.termek_id,
          mennyiseg: c.mennyiseg,
          nev: prod.nev,
          ar: prod.ar,
          keszlet_db: prod.keszlet_db,
          kategoria_nev: prod.kategoria_nev,
          kep_url: prod.kep_url || '',
        };
      })
      .filter(Boolean);
  }
}

// Tétel hozzáadása készletellenőrzéssel
async function addToCartDB(userId, termekId, mennyiseg = 1) {
  try {
    const [products] = await pool.query('SELECT ar, keszlet_db, aktiv FROM termekek WHERE id = ?', [termekId]);
    if (products.length === 0 || products[0].aktiv === 0) {
      throw userError('A termék jelenleg nem elérhető!', 404);
    }

    const product = products[0];
    const [existing] = await pool.query(
      'SELECT id, mennyiseg FROM kosar_tetelek WHERE felhasznalo_id = ? AND termek_id = ?',
      [userId, termekId]
    );

    const jelenlegiMennyiseg = existing.length > 0 ? existing[0].mennyiseg : 0;
    const ujMennyiseg = jelenlegiMennyiseg + mennyiseg;

    if (ujMennyiseg > product.keszlet_db) {
      throw userError(`Sajnos nincs ennyi készleten! Maximum elérhető: ${product.keszlet_db} db`, 409);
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
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    store.cart = store.cart || [];
    const prod = store.products.find((p) => Number(p.id) === Number(termekId));
    if (!prod || prod.aktiv === 0) {
      throw userError('A termék jelenleg nem elérhető!', 404);
    }
    const existing = store.cart.find(
      (c) => Number(c.felhasznalo_id) === Number(userId) && Number(c.termek_id) === Number(termekId)
    );
    // Ugyanaz a készletellenőrzés, mint a MySQL ágon (csendes levágás helyett 409)
    const ujMennyiseg = (existing ? existing.mennyiseg : 0) + mennyiseg;
    if (ujMennyiseg > prod.keszlet_db) {
      throw userError(`Sajnos nincs ennyi készleten! Maximum elérhető: ${prod.keszlet_db} db`, 409);
    }
    if (existing) {
      existing.mennyiseg = ujMennyiseg;
      writeLocalStore(store);
      return existing.id;
    }
    // Sorszám az időbélyeg helyett: a Date.now() nagyobb a route által elfogadott legnagyobb
    // azonosítónál (MAX_ID), így az ilyen tételt se módosítani, se törölni nem lehetett.
    // A régi, időbélyeges azonosítókat kihagyjuk a maximumból.
    const newId = store.cart.reduce((max, c) => (Number(c.id) <= MAX_ID ? Math.max(max, Number(c.id)) : max), 0) + 1;
    store.cart.push({
      id: newId,
      felhasznalo_id: Number(userId),
      termek_id: Number(termekId),
      mennyiseg,
    });
    writeLocalStore(store);
    return newId;
  }
}

// Mennyiség módosítása készletkorláttal. Igaz, ha a tétel létezett.
async function updateCartItemQuantity(cartItemId, userId, mennyiseg) {
  if (mennyiseg <= 0) {
    return removeCartItem(cartItemId, userId);
  }

  try {
    const [cartRows] = await pool.query(
      'SELECT termek_id FROM kosar_tetelek WHERE id = ? AND felhasznalo_id = ?',
      [cartItemId, userId]
    );
    if (cartRows.length === 0) return false;

    const [products] = await pool.query('SELECT keszlet_db FROM termekek WHERE id = ?', [cartRows[0].termek_id]);
    if (products.length > 0 && mennyiseg > products[0].keszlet_db) {
      throw userError(`Készlethiány! Csak ${products[0].keszlet_db} db áll rendelkezésre.`, 409);
    }

    await pool.query(
      'UPDATE kosar_tetelek SET mennyiseg = ? WHERE id = ? AND felhasznalo_id = ?',
      [mennyiseg, cartItemId, userId]
    );
    return true;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const tetel = (store.cart || []).find(
      (c) => Number(c.id) === Number(cartItemId) && Number(c.felhasznalo_id) === Number(userId)
    );
    if (!tetel) return false;
    const prod = store.products.find((p) => Number(p.id) === Number(tetel.termek_id));
    if (prod && mennyiseg > prod.keszlet_db) {
      throw userError(`Készlethiány! Csak ${prod.keszlet_db} db áll rendelkezésre.`, 409);
    }
    tetel.mennyiseg = mennyiseg;
    writeLocalStore(store);
    return true;
  }
}

// Tétel törlése a kosárból. Igaz, ha a tétel létezett.
async function removeCartItem(cartItemId, userId) {
  try {
    const [result] = await pool.query('DELETE FROM kosar_tetelek WHERE id = ? AND felhasznalo_id = ?', [cartItemId, userId]);
    return result.affectedRows > 0;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const elotte = (store.cart || []).length;
    store.cart = (store.cart || []).filter(
      (c) => !(Number(c.id) === Number(cartItemId) && Number(c.felhasznalo_id) === Number(userId))
    );
    writeLocalStore(store);
    return store.cart.length < elotte;
  }
}

// Teljes kosár ürítése
async function clearCartDB(userId) {
  try {
    await pool.query('DELETE FROM kosar_tetelek WHERE felhasznalo_id = ?', [userId]);
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    store.cart = (store.cart || []).filter((c) => Number(c.felhasznalo_id) !== Number(userId));
    writeLocalStore(store);
  }
}

module.exports = {
  getCartByUserId,
  addToCartDB,
  updateCartItemQuantity,
  removeCartItem,
  clearCartDB,
};
