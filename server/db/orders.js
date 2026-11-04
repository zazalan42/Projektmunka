// Rendelés adatbázis modul (Boti) - Státuszmódosító és admin lekérdezésekkel
const pool = require('../db');

// Rendelés tranzakció mentése
// fizetesiMod: 'utanvet' (alap) vagy 'bankkartya' (ilyenkor a rendelés fizetésre vár)
async function createOrderTransaction(userId, szallitasiCim, szamlazasiCim, items, vegosszeg, fizetesiMod = 'utanvet') {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const kartyas = fizetesiMod === 'bankkartya';
    const statusz = kartyas ? 'Fizetésre vár' : 'Feldolgozás alatt';
    const fizetesStatusz = kartyas ? 'fizetesre_var' : 'nincs';

    const [orderResult] = await connection.query(
      'INSERT INTO rendelesek (felhasznalo_id, statusz, szallitasi_cim, szamlazasi_cim, vegosszeg, fizetesi_mod, fizetes_statusz) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, statusz, szallitasiCim, szamlazasiCim, vegosszeg, fizetesiMod, fizetesStatusz]
    );
    const orderId = orderResult.insertId;

    for (const item of items) {
      await connection.query(
        'INSERT INTO rendeles_tetelek (rendeles_id, termek_id, darabszam, egysegar) VALUES (?, ?, ?, ?)',
        [orderId, item.termek_id, item.darabszam, item.egysegar]
      );
      await connection.query(
        'UPDATE termekek SET keszlet_db = keszlet_db - ? WHERE id = ?',
        [item.darabszam, item.termek_id]
      );
    }

    await connection.query('DELETE FROM kosar_tetelek WHERE felhasznalo_id = ?', [userId]);
    await connection.commit();
    return orderId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Felhasználó rendelései
async function getOrdersByUserId(userId) {
  const [orders] = await pool.query(
    'SELECT * FROM rendelesek WHERE felhasznalo_id = ? ORDER BY letrehozva DESC',
    [userId]
  );
  for (const order of orders) {
    const [items] = await pool.query(`
      SELECT rt.id, rt.darabszam, rt.egysegar, t.nev
      FROM rendeles_tetelek rt
      JOIN termekek t ON rt.termek_id = t.id
      WHERE rt.rendeles_id = ?
    `, [order.id]);
    order.tetelek = items;
  }
  return orders;
}

// Összes rendelés lekérése Admin számára vásárló adatokkal
async function getAllOrdersAdmin() {
  const [orders] = await pool.query(`
    SELECT 
      r.id, r.felhasznalo_id, r.statusz, r.letrehozva, r.szallitasi_cim, r.vegosszeg,
      f.nev AS vasarlo_nev, f.email AS vasarlo_email
    FROM rendelesek r
    JOIN felhasznalok f ON r.felhasznalo_id = f.id
    ORDER BY r.letrehozva DESC
  `);
  return orders;
}

// Rendelés státuszának frissítése (Megengedett: 'Feldolgozás alatt', 'Teljesítve', 'Törölve')
async function updateOrderStatus(orderId, newStatus) {
  const validStatuses = ['Feldolgozás alatt', 'Teljesítve', 'Törölve'];
  if (!validStatuses.includes(newStatus)) {
    throw new Error(`Érvénytelen státusz: ${newStatus}`);
  }

  await pool.query('UPDATE rendelesek SET statusz = ? WHERE id = ?', [newStatus, orderId]);
}

// Rendelés tételei az adatbázisból (az ár a termékek táblából jön, nem a böngészőtől)
async function getOrderItemsWithPrices(orderId) {
  const [rows] = await pool.query(`
    SELECT t.nev, t.ar AS egysegar, rt.darabszam
    FROM rendeles_tetelek rt
    JOIN termekek t ON rt.termek_id = t.id
    WHERE rt.rendeles_id = ?
  `, [orderId]);
  return rows;
}

// Stripe munkamenet azonosító mentése a rendeléshez
async function setStripeSession(orderId, sessionId) {
  await pool.query('UPDATE rendelesek SET stripe_session_id = ? WHERE id = ?', [sessionId, orderId]);
}

// Egy rendelés lekérése azonosító alapján
async function getOrderById(orderId) {
  const [rows] = await pool.query('SELECT * FROM rendelesek WHERE id = ?', [orderId]);
  return rows[0];
}

// Kifizetettnek jelölés: a rendelés mehet a feldolgozásba
async function markOrderPaid(orderId) {
  await pool.query(
    "UPDATE rendelesek SET fizetes_statusz = 'kifizetve', statusz = 'Feldolgozás alatt' WHERE id = ?",
    [orderId]
  );
}

module.exports = {
  createOrderTransaction,
  getOrderItemsWithPrices,
  setStripeSession,
  getOrderById,
  markOrderPaid,
  getOrdersByUserId,
  getAllOrdersAdmin,
  updateOrderStatus
};
