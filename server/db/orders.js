// Rendelés tranzakciókezelés adatbázis modul (Boti)
const pool = require('../db');

// Rendelés mentése egyetlen atomi tranzakcióban
async function createOrderTransaction(userId, szallitasiCim, szamlazasiCim, items, vegosszeg) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Rendelés fejléc létrehozása
    const [orderResult] = await connection.query(
      'INSERT INTO rendelesek (felhasznalo_id, statusz, szallitasi_cim, szamlazasi_cim, vegosszeg) VALUES (?, ?, ?, ?, ?)',
      [userId, 'Feldolgozás alatt', szallitasiCim, szamlazasiCim, vegosszeg]
    );
    const orderId = orderResult.insertId;

    // 2. Tételek beszúrása és készlet levonása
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

    // 3. Felhasználó kosarának kiürítése a rendelés leadása után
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

module.exports = {
  createOrderTransaction
};
