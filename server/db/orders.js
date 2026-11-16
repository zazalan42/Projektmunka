// Rendelés adatbázis modul (Boti) - MySQL + Helyi JSON tárolóval, tétellistával és státuszkezeléssel
const pool = require('../db');
const { readLocalStore, writeLocalStore } = require('./seed-products');

// Kezdeti mintarendelések, hogy az Admin táblázatban azonnal látszódjanak a beérkezett rendelések
const DEFAULT_ORDERS = [
  {
    id: 1001,
    felhasznalo_id: 2,
    vasarlo_nev: 'Kalandor Béla',
    vasarlo_email: 'bela@kalandozok.hu',
    statusz: 'Feldolgozás alatt',
    fizetesi_mod: 'utanvet',
    fizetes_statusz: 'nincs',
    szallitasi_cim: 'Központi Hercegség, Alkímia utca 12., 2. emelet (Dobd be a toronyablakon)',
    szamlazasi_cim: 'Központi Hercegség, Alkímia utca 12., 2. emelet',
    vegosszeg: 101,
    letrehozva: '2026-11-15T14:20:00.000Z',
    tetelek: [
      { id: 1, termek_id: 2, nev: 'Nagyobb Életerő Nektár', darabszam: 1, egysegar: 45 },
      { id: 2, termek_id: 3, nev: 'Csillagfény Mana Elixír', darabszam: 2, egysegar: 28 },
    ],
  },
  {
    id: 1002,
    felhasznalo_id: 2,
    vasarlo_nev: 'Holdfény Lilla',
    vasarlo_email: 'lilla@ezusterdo.hu',
    statusz: 'Kiszállítva',
    fizetesi_mod: 'bankkartya',
    fizetes_statusz: 'kifizetve',
    szallitasi_cim: 'Nyugati Erdővidék, Tölgyfa liget 7. (Bagolypostával)',
    szamlazasi_cim: 'Nyugati Erdővidék, Tölgyfa liget 7.',
    vegosszeg: 124,
    letrehozva: '2026-11-14T18:05:00.000Z',
    tetelek: [
      { id: 3, termek_id: 8, nev: 'Árnyfátyol Láthatatlanság Főzet', darabszam: 1, egysegar: 72 },
      { id: 4, termek_id: 7, nev: 'Bagolyszem Éjjellátó Elixír', darabszam: 2, egysegar: 26 },
    ],
  },
  {
    id: 1003,
    felhasznalo_id: 1,
    vasarlo_nev: 'Viharlovag Gergő',
    vasarlo_email: 'gergo@eszakivar.hu',
    statusz: 'Teljesítve',
    fizetesi_mod: 'utanvet',
    fizetes_statusz: 'kifizetve',
    szallitasi_cim: 'Északi Királyság, Fagyos Bérc Erőd 1.',
    szamlazasi_cim: 'Északi Királyság, Fagyos Bérc Erőd 1.',
    vegosszeg: 173,
    letrehozva: '2026-11-12T09:45:00.000Z',
    tetelek: [
      { id: 5, termek_id: 4, nev: 'Ősi Sárkányvér Nektár', darabszam: 1, egysegar: 85 },
      { id: 6, termek_id: 11, nev: 'Északi Zúzmara Fagyolaj', darabszam: 1, egysegar: 42 },
      { id: 7, termek_id: 14, nev: 'Titánbőr Kőpajzs Főzet', darabszam: 1, egysegar: 46 },
    ],
  },
];

function ensureLocalOrders(store) {
  if (!Array.isArray(store.orders) || store.orders.length === 0) {
    store.orders = DEFAULT_ORDERS.map((o) => ({
      ...o,
      tetelek: o.tetelek.map((t) => ({ ...t })),
    }));
    writeLocalStore(store);
  }
  return store.orders;
}

// Rendelés tranzakció mentése (MySQL + helyi tároló)
async function createOrderTransaction(
  userId,
  szallitasiCim,
  szamlazasiCim,
  items,
  vegosszeg,
  fizetesiMod = 'utanvet',
  customerMeta = {}
) {
  const store = readLocalStore();
  ensureLocalOrders(store);

  // Tételek normalizálása és terméknév feloldása
  const normalizedItems = items.map((item, idx) => {
    const rawId = item.termek_id ?? item.id;
    const numId = Number(rawId);
    const prod = !Number.isNaN(numId)
      ? (store.products || []).find((p) => Number(p.id) === numId)
      : null;

    const darabszam = Math.max(1, parseInt(item.darabszam ?? item.mennyiseg ?? 1, 10) || 1);
    const egysegar = parseInt(item.egysegar ?? item.ar ?? (prod ? prod.ar : 0), 10) || 0;
    const nev = item.nev || (prod ? prod.nev : 'Egyedi Varázsfőzet');

    return {
      id: Date.now() + idx,
      termek_id: !Number.isNaN(numId) && numId > 0 && numId < 1000000 ? numId : null,
      nev,
      darabszam,
      egysegar,
    };
  });

  const calculatedTotal = normalizedItems.reduce((sum, i) => sum + i.darabszam * i.egysegar, 0);
  const finalTotal = calculatedTotal > 0 ? calculatedTotal : parseInt(vegosszeg, 10) || 0;

  // Készlet csökkentése és rendelés mentése a helyi tárolóban
  for (const item of normalizedItems) {
    if (item.termek_id) {
      const p = (store.products || []).find((pr) => Number(pr.id) === Number(item.termek_id));
      if (p) {
        p.keszlet_db = Math.max(0, (p.keszlet_db || 0) - item.darabszam);
      }
    }
  }

  const maxOrderId = store.orders.reduce((max, o) => Math.max(max, Number(o.id) || 1000), 1000);
  const localOrderId = maxOrderId + 1;

  const newOrder = {
    id: localOrderId,
    felhasznalo_id: userId || 2,
    vasarlo_nev: customerMeta.vasarloNev || 'Kalandor Béla',
    vasarlo_email: customerMeta.vasarloEmail || 'bela@kalandozok.hu',
    statusz: 'Feldolgozás alatt',
    fizetesi_mod: fizetesiMod,
    fizetes_statusz: fizetesiMod === 'bankkartya' ? 'kifizetve' : 'nincs',
    szallitasi_cim: szallitasiCim,
    szamlazasi_cim: szamlazasiCim || szallitasiCim,
    vegosszeg: finalTotal,
    letrehozva: new Date().toISOString(),
    tetelek: normalizedItems,
  };

  store.orders = [newOrder, ...store.orders];
  if (userId && Array.isArray(store.cart)) {
    store.cart = store.cart.filter((c) => Number(c.felhasznalo_id) !== Number(userId));
  }
  writeLocalStore(store);

  // Ha a MySQL is elérhető, ott is rögzítjük tranzakcióban
  try {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const statusz = 'Feldolgozás alatt';
      const fizetesStatusz = fizetesiMod === 'bankkartya' ? 'fizetesre_var' : 'nincs';

      const [orderResult] = await connection.query(
        'INSERT INTO rendelesek (felhasznalo_id, statusz, szallitasi_cim, szamlazasi_cim, vegosszeg, fizetesi_mod, fizetes_statusz) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [userId || 2, statusz, szallitasiCim, szamlazasiCim || szallitasiCim, finalTotal, fizetesiMod, fizetesStatusz]
      );
      const dbOrderId = orderResult.insertId;

      for (const item of normalizedItems) {
        if (item.termek_id) {
          await connection.query(
            'INSERT INTO rendeles_tetelek (rendeles_id, termek_id, darabszam, egysegar) VALUES (?, ?, ?, ?)',
            [dbOrderId, item.termek_id, item.darabszam, item.egysegar]
          );
          await connection.query(
            'UPDATE termekek SET keszlet_db = GREATEST(0, keszlet_db - ?) WHERE id = ?',
            [item.darabszam, item.termek_id]
          );
        }
      }

      if (userId) {
        await connection.query('DELETE FROM kosar_tetelek WHERE felhasznalo_id = ?', [userId]);
      }
      await connection.commit();
      return dbOrderId;
    } catch (txErr) {
      await connection.rollback();
      throw txErr;
    } finally {
      connection.release();
    }
  } catch (dbErr) {
    // Ha a MySQL nem fut, a helyi tárolóba mentett rendelés azonosítóját adjuk vissza
    return localOrderId;
  }
}

// Felhasználó saját rendelései
async function getOrdersByUserId(userId) {
  try {
    const [orders] = await pool.query(
      'SELECT * FROM rendelesek WHERE felhasznalo_id = ? ORDER BY letrehozva DESC',
      [userId]
    );
    for (const order of orders) {
      const [items] = await pool.query(
        `SELECT rt.id, rt.termek_id, rt.darabszam, rt.egysegar, COALESCE(t.nev, 'Egyedi főzet') AS nev
         FROM rendeles_tetelek rt
         LEFT JOIN termekek t ON rt.termek_id = t.id
         WHERE rt.rendeles_id = ?`,
        [order.id]
      );
      order.tetelek = items;
    }
    return orders;
  } catch (err) {
    const store = readLocalStore();
    const orders = ensureLocalOrders(store);
    return orders.filter((o) => !userId || Number(o.felhasznalo_id) === Number(userId));
  }
}

// Összes rendelés lekérése Admin számára vásárló adatokkal ÉS a rendelt tételekkel
async function getAllOrdersAdmin() {
  try {
    const [orders] = await pool.query(`
      SELECT 
        r.id, r.felhasznalo_id, r.statusz, r.letrehozva, r.szallitasi_cim, r.szamlazasi_cim,
        r.vegosszeg, r.fizetesi_mod, r.fizetes_statusz,
        COALESCE(f.nev, 'Vendég Kalandor') AS vasarlo_nev,
        COALESCE(f.email, '') AS vasarlo_email
      FROM rendelesek r
      LEFT JOIN felhasznalok f ON r.felhasznalo_id = f.id
      ORDER BY r.letrehozva DESC, r.id DESC
    `);

    for (const order of orders) {
      const [items] = await pool.query(
        `SELECT rt.id, rt.termek_id, rt.darabszam, rt.egysegar, COALESCE(t.nev, 'Egyedi főzet') AS nev
         FROM rendeles_tetelek rt
         LEFT JOIN termekek t ON rt.termek_id = t.id
         WHERE rt.rendeles_id = ?`,
        [order.id]
      );
      order.tetelek = items;
    }
    return orders;
  } catch (err) {
    const store = readLocalStore();
    const orders = ensureLocalOrders(store);
    return [...orders].sort((a, b) => new Date(b.letrehozva) - new Date(a.letrehozva));
  }
}

// Rendelés státuszának frissítése
async function updateOrderStatus(orderId, newStatus) {
  const statusMap = {
    Pending: 'Feldolgozás alatt',
    Shipped: 'Kiszállítva',
    Completed: 'Teljesítve',
    Cancelled: 'Törölve',
  };
  const normalizedStatus = statusMap[newStatus] || newStatus;
  const validStatuses = ['Feldolgozás alatt', 'Kiszállítva', 'Teljesítve', 'Törölve', 'Fizetésre vár'];

  if (!validStatuses.includes(normalizedStatus)) {
    throw new Error(`Érvénytelen státusz: ${newStatus}`);
  }

  // Helyi tároló frissítése
  const store = readLocalStore();
  ensureLocalOrders(store);
  store.orders = store.orders.map((o) =>
    Number(o.id) === Number(orderId) ? { ...o, statusz: normalizedStatus } : o
  );
  writeLocalStore(store);

  try {
    await pool.query('UPDATE rendelesek SET statusz = ? WHERE id = ?', [normalizedStatus, orderId]);
  } catch (_) {}

  return normalizedStatus;
}

// Rendelés tételei az adatbázisból
async function getOrderItemsWithPrices(orderId) {
  try {
    const [rows] = await pool.query(
      `SELECT COALESCE(t.nev, 'Egyedi főzet') AS nev, rt.egysegar, rt.darabszam
       FROM rendeles_tetelek rt
       LEFT JOIN termekek t ON rt.termek_id = t.id
       WHERE rt.rendeles_id = ?`,
      [orderId]
    );
    return rows;
  } catch (err) {
    const store = readLocalStore();
    const found = ensureLocalOrders(store).find((o) => Number(o.id) === Number(orderId));
    return found ? found.tetelek : [];
  }
}

// Stripe munkamenet azonosító mentése a rendeléshez
async function setStripeSession(orderId, sessionId) {
  try {
    await pool.query('UPDATE rendelesek SET stripe_session_id = ? WHERE id = ?', [sessionId, orderId]);
  } catch (_) {
    const store = readLocalStore();
    ensureLocalOrders(store);
    store.orders = store.orders.map((o) =>
      Number(o.id) === Number(orderId) ? { ...o, stripe_session_id: sessionId } : o
    );
    writeLocalStore(store);
  }
}

// Egy rendelés lekérése azonosító alapján
async function getOrderById(orderId) {
  try {
    const [rows] = await pool.query('SELECT * FROM rendelesek WHERE id = ?', [orderId]);
    return rows[0];
  } catch (_) {
    const store = readLocalStore();
    return ensureLocalOrders(store).find((o) => Number(o.id) === Number(orderId)) || null;
  }
}

// Kifizetettnek jelölés
async function markOrderPaid(orderId) {
  try {
    await pool.query(
      "UPDATE rendelesek SET fizetes_statusz = 'kifizetve', statusz = 'Feldolgozás alatt' WHERE id = ?",
      [orderId]
    );
  } catch (_) {
    const store = readLocalStore();
    ensureLocalOrders(store);
    store.orders = store.orders.map((o) =>
      Number(o.id) === Number(orderId)
        ? { ...o, fizetes_statusz: 'kifizetve', statusz: 'Feldolgozás alatt' }
        : o
    );
    writeLocalStore(store);
  }
}

module.exports = {
  createOrderTransaction,
  getOrderItemsWithPrices,
  setStripeSession,
  getOrderById,
  markOrderPaid,
  getOrdersByUserId,
  getAllOrdersAdmin,
  updateOrderStatus,
};
