// Rendelés tranzakciókezelés adatbázis modul (Boti) - Részletes lekérdezéssel
const pool = require('../db');

// Rendelés mentése atomi tranzakcióban
async function createOrderTransaction(userId, szallitasiCim, szamlazasiCim, items, vegosszeg) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [orderResult] = await connection.query(
      'INSERT INTO rendelesek (felhasznalo_id, statusz, szallitasi_cim, szamlazasi_cim, vegosszeg) VALUES (?, ?, ?, ?, ?)',
      [userId, 'Feldolgozás alatt', szallitasiCim, szamlazasiCim, vegosszeg]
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
    console.error('[Tranzakció Hiba - Rendelés Rollback]:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Felhasználó korábbi rendeléseinek lekérése tételekkel együtt
async function getOrdersByUserId(userId) {
  const [orders] = await pool.query(
    'SELECT * FROM rendelesek WHERE felhasznalo_id = ? ORDER BY letrehozva DESC',
    [userId]
  );

  for (const order of orders) {
    const [items] = await pool.query(`
      SELECT 
        rt.id, rt.darabszam, rt.egysegar,
        t.nev,
        COALESCE(MIN(tk.kep_url), '') AS kep_url
      FROM rendeles_tetelek rt
      JOIN termekek t ON rt.termek_id = t.id
      LEFT JOIN termekkepek tk ON t.id = tk.termek_id
      WHERE rt.rendeles_id = ?
      GROUP BY rt.id
    `, [order.id]);
    order.tetelek = items;
  }

  return orders;
}

module.exports = {
  createOrderTransaction,
  getOrdersByUserId
};
