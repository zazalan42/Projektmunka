// Rendelés adatbázis modul (Boti) - MySQL + Helyi JSON tárolóval, tétellistával és státuszkezeléssel
const pool = require('../db');
const { isDbDown } = pool;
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

// Felhasználónak szóló hiba HTTP státuszkóddal (a route ezt küldi vissza)
function userError(uzenet, status) {
  const hiba = new Error(uzenet);
  hiba.status = status;
  return hiba;
}

// Rendelés tranzakció mentése (MySQL, ha nem elérhető: helyi tároló)
// Az `items` már ellenőrzött lista: [{ termek_id, darabszam }]. Az árat MINDIG az adatbázisból vesszük,
// a kliens által küldött árat és végösszeget figyelmen kívül hagyjuk.
async function createOrderTransaction(
  userId,
  szallitasiCim,
  szamlazasiCim,
  items,
  fizetesiMod = 'utanvet',
  customerMeta = {}
) {
  let connection;
  try {
    connection = await pool.getConnection();
  } catch (connErr) {
    if (!isDbDown(connErr)) throw connErr;
    // Ha a MySQL nem fut, a helyi tárolóba mentjük a rendelést
    return createLocalOrder(userId, szallitasiCim, szamlazasiCim, items, fizetesiMod, customerMeta);
  }

  try {
    await connection.beginTransaction();

    // Termékek zárolása (FOR UPDATE), így két egyidejű rendelés nem adhatja el ugyanazt a készletet.
    // Azonosító szerinti sorrendben zárolunk, hogy ne legyen holtpont.
    const rendezett = items.filter((i) => i.termek_id).sort((a, b) => a.termek_id - b.termek_id);
    // Az egyedi főzetek árát a route már kiszámolta, nincs hozzájuk termék és készlet
    const tetelek = items.filter((i) => !i.termek_id).map((i) => ({ termek_id: null, ...i }));
    for (const item of rendezett) {
      const [rows] = await connection.query(
        'SELECT id, nev, ar, keszlet_db, aktiv FROM termekek WHERE id = ? FOR UPDATE',
        [item.termek_id]
      );
      const termek = rows[0];
      if (!termek || !termek.aktiv) {
        throw userError(`A(z) #${item.termek_id} termék nem elérhető.`, 404);
      }
      if (termek.keszlet_db < item.darabszam) {
        throw userError(`Nincs elég készlet: ${termek.nev} (elérhető: ${termek.keszlet_db} db)`, 409);
      }
      tetelek.push({ termek_id: termek.id, darabszam: item.darabszam, egysegar: termek.ar });
    }

    const vegosszeg = tetelek.reduce((sum, t) => sum + t.darabszam * t.egysegar, 0);
    const fizetesStatusz = fizetesiMod === 'bankkartya' ? 'fizetesre_var' : 'nincs';

    const [orderResult] = await connection.query(
      `INSERT INTO rendelesek (felhasznalo_id, vasarlo_nev, vasarlo_email, statusz, szallitasi_cim, szamlazasi_cim, vegosszeg, fizetesi_mod, fizetes_statusz)
       VALUES (?, ?, ?, 'Feldolgozás alatt', ?, ?, ?, ?, ?)`,
      [
        userId || null,
        customerMeta.vasarloNev || null,
        customerMeta.vasarloEmail || null,
        szallitasiCim,
        szamlazasiCim || szallitasiCim,
        vegosszeg,
        fizetesiMod,
        fizetesStatusz,
      ]
    );
    const dbOrderId = orderResult.insertId;

    for (const t of tetelek) {
      await connection.query(
        'INSERT INTO rendeles_tetelek (rendeles_id, termek_id, egyedi_nev, darabszam, egysegar) VALUES (?, ?, ?, ?, ?)',
        [dbOrderId, t.termek_id, t.egyedi_nev || null, t.darabszam, t.egysegar]
      );
      if (!t.termek_id) continue;
      await connection.query('UPDATE termekek SET keszlet_db = keszlet_db - ? WHERE id = ?', [
        t.darabszam,
        t.termek_id,
      ]);
    }

    // Kártyás rendelésnél a kosár csak a sikeres fizetés után ürül (lásd markOrderPaid),
    // így megszakított vagy sikertelen fizetés után a vásárló kosara megmarad
    if (userId && fizetesiMod !== 'bankkartya') {
      await connection.query('DELETE FROM kosar_tetelek WHERE felhasznalo_id = ?', [userId]);
    }
    await connection.commit();
    return { orderId: dbOrderId, vegosszeg };
  } catch (txErr) {
    await connection.rollback().catch(() => {});
    throw txErr;
  } finally {
    connection.release();
  }
}

// Rendelés mentése a helyi JSON tárolóba (csak ha a MySQL nem érhető el)
function createLocalOrder(userId, szallitasiCim, szamlazasiCim, items, fizetesiMod, customerMeta) {
  const store = readLocalStore();
  ensureLocalOrders(store);

  const tetelek = items.map((item, idx) => {
    if (!item.termek_id) {
      return { id: Date.now() + idx, termek_id: null, nev: item.egyedi_nev, darabszam: item.darabszam, egysegar: item.egysegar };
    }
    const prod = (store.products || []).find((p) => Number(p.id) === Number(item.termek_id));
    if (!prod || prod.aktiv === 0) {
      throw userError(`A(z) #${item.termek_id} termék nem elérhető.`, 404);
    }
    if ((prod.keszlet_db || 0) < item.darabszam) {
      throw userError(`Nincs elég készlet: ${prod.nev} (elérhető: ${prod.keszlet_db || 0} db)`, 409);
    }
    return { id: Date.now() + idx, termek_id: prod.id, nev: prod.nev, darabszam: item.darabszam, egysegar: prod.ar, prod };
  });

  for (const t of tetelek) {
    if (!t.prod) continue;
    t.prod.keszlet_db -= t.darabszam;
    delete t.prod;
  }

  const vegosszeg = tetelek.reduce((sum, t) => sum + t.darabszam * t.egysegar, 0);
  const maxOrderId = store.orders.reduce((max, o) => Math.max(max, Number(o.id) || 1000), 1000);
  const localOrderId = maxOrderId + 1;

  store.orders = [
    {
      id: localOrderId,
      felhasznalo_id: userId || null,
      vasarlo_nev: customerMeta.vasarloNev || 'Vendég Kalandor',
      vasarlo_email: customerMeta.vasarloEmail || '',
      statusz: 'Feldolgozás alatt',
      fizetesi_mod: fizetesiMod,
      fizetes_statusz: fizetesiMod === 'bankkartya' ? 'fizetesre_var' : 'nincs',
      szallitasi_cim: szallitasiCim,
      szamlazasi_cim: szamlazasiCim || szallitasiCim,
      vegosszeg,
      letrehozva: new Date().toISOString(),
      tetelek,
    },
    ...store.orders,
  ];
  if (fizetesiMod !== 'bankkartya') clearLocalCart(store, userId);
  writeLocalStore(store);
  return { orderId: localOrderId, vegosszeg };
}

// A felhasználó kosarának ürítése a helyi tárolóban (vendégnél nincs mit üríteni)
function clearLocalCart(store, userId) {
  if (userId && Array.isArray(store.cart)) {
    store.cart = store.cart.filter((c) => Number(c.felhasznalo_id) !== Number(userId));
  }
}

// A rendelések tételeinek hozzácsatolása (MySQL)
async function attachItems(orders) {
  for (const order of orders) {
    const [items] = await pool.query(
      `SELECT rt.id, rt.termek_id, rt.darabszam, rt.egysegar, COALESCE(t.nev, rt.egyedi_nev, 'Egyedi főzet') AS nev
       FROM rendeles_tetelek rt
       LEFT JOIN termekek t ON rt.termek_id = t.id
       WHERE rt.rendeles_id = ?`,
      [order.id]
    );
    order.tetelek = items;
  }
  return orders;
}

// Felhasználó saját rendelései
async function getOrdersByUserId(userId) {
  if (!userId) return [];
  try {
    const [orders] = await pool.query(
      'SELECT * FROM rendelesek WHERE felhasznalo_id = ? ORDER BY letrehozva DESC, id DESC',
      [userId]
    );
    return await attachItems(orders);
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const orders = ensureLocalOrders(store);
    return orders.filter((o) => Number(o.felhasznalo_id) === Number(userId));
  }
}

// Összes rendelés lekérése Admin számára vásárló adatokkal ÉS a rendelt tételekkel
async function getAllOrdersAdmin() {
  try {
    const [orders] = await pool.query(`
      SELECT 
        r.id, r.felhasznalo_id, r.statusz, r.letrehozva, r.szallitasi_cim, r.szamlazasi_cim,
        r.vegosszeg, r.fizetesi_mod, r.fizetes_statusz,
        COALESCE(r.vasarlo_nev, f.nev, 'Vendég Kalandor') AS vasarlo_nev,
        COALESCE(r.vasarlo_email, f.email, '') AS vasarlo_email
      FROM rendelesek r
      LEFT JOIN felhasznalok f ON r.felhasznalo_id = f.id
      ORDER BY r.letrehozva DESC, r.id DESC
    `);
    return await attachItems(orders);
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const orders = ensureLocalOrders(store);
    return [...orders].sort((a, b) => new Date(b.letrehozva) - new Date(a.letrehozva));
  }
}

const TOROLT = 'Törölve';

// Rendelés státuszának frissítése készletkezeléssel:
// törléskor a tételek visszakerülnek a készletbe, törölt rendelés visszaállításakor újra levonjuk őket.
async function updateOrderStatus(orderId, newStatus) {
  const statusMap = {
    Pending: 'Feldolgozás alatt',
    Shipped: 'Kiszállítva',
    Completed: 'Teljesítve',
    Cancelled: TOROLT,
  };
  const normalizedStatus = statusMap[newStatus] || newStatus;
  const validStatuses = ['Feldolgozás alatt', 'Kiszállítva', 'Teljesítve', TOROLT, 'Fizetésre vár'];

  if (!validStatuses.includes(normalizedStatus)) {
    throw userError('Érvénytelen státusz!', 400);
  }

  let connection;
  try {
    connection = await pool.getConnection();
  } catch (connErr) {
    if (!isDbDown(connErr)) throw connErr;
    return updateLocalOrderStatus(orderId, normalizedStatus);
  }

  try {
    await connection.beginTransaction();

    const [rows] = await connection.query('SELECT statusz FROM rendelesek WHERE id = ? FOR UPDATE', [orderId]);
    if (rows.length === 0) {
      throw userError('A rendelés nem található.', 404);
    }
    const regiStatusz = rows[0].statusz;

    if (regiStatusz !== TOROLT && normalizedStatus === TOROLT) {
      // Törlés: a tételek visszakerülnek a készletbe
      await connection.query(
        `UPDATE termekek t
         JOIN rendeles_tetelek rt ON rt.termek_id = t.id
         SET t.keszlet_db = t.keszlet_db + rt.darabszam
         WHERE rt.rendeles_id = ?`,
        [orderId]
      );
    } else if (regiStatusz === TOROLT && normalizedStatus !== TOROLT) {
      // Visszaállítás: újra levonjuk a készletet, ha van elég
      const [tetelek] = await connection.query(
        `SELECT rt.termek_id, rt.darabszam, t.nev, t.keszlet_db
         FROM rendeles_tetelek rt
         JOIN termekek t ON rt.termek_id = t.id
         WHERE rt.rendeles_id = ?
         ORDER BY rt.termek_id
         FOR UPDATE`,
        [orderId]
      );
      for (const t of tetelek) {
        if (t.keszlet_db < t.darabszam) {
          throw userError(`Nincs elég készlet a visszaállításhoz: ${t.nev} (elérhető: ${t.keszlet_db} db)`, 409);
        }
        await connection.query('UPDATE termekek SET keszlet_db = keszlet_db - ? WHERE id = ?', [
          t.darabszam,
          t.termek_id,
        ]);
      }
    }

    await connection.query('UPDATE rendelesek SET statusz = ? WHERE id = ?', [normalizedStatus, orderId]);
    await connection.commit();
    return normalizedStatus;
  } catch (err) {
    await connection.rollback().catch(() => {});
    throw err;
  } finally {
    connection.release();
  }
}

// Státusz frissítése a helyi tárolóban (ha a MySQL nem fut), ugyanazzal a készletkezeléssel, mint az SQL ágban
function updateLocalOrderStatus(orderId, normalizedStatus) {
  const store = readLocalStore();
  const order = ensureLocalOrders(store).find((o) => Number(o.id) === Number(orderId));
  if (!order) {
    throw userError('A rendelés nem található.', 404);
  }

  // Csak a még létező bolti termékek tételei számítanak, az egyedi főzetnek nincs készlete
  const tetelek = (order.tetelek || [])
    .map((t) => ({ t, prod: t.termek_id && (store.products || []).find((p) => Number(p.id) === Number(t.termek_id)) }))
    .filter(({ prod }) => prod);

  if (order.statusz !== TOROLT && normalizedStatus === TOROLT) {
    for (const { t, prod } of tetelek) prod.keszlet_db = (prod.keszlet_db || 0) + t.darabszam;
  } else if (order.statusz === TOROLT && normalizedStatus !== TOROLT) {
    // Hiba esetén a beolvasott tárolót nem írjuk vissza, így a már levont tételek sem változnak
    for (const { t, prod } of tetelek) {
      if ((prod.keszlet_db || 0) < t.darabszam) {
        throw userError(`Nincs elég készlet a visszaállításhoz: ${prod.nev} (elérhető: ${prod.keszlet_db || 0} db)`, 409);
      }
      prod.keszlet_db -= t.darabszam;
    }
  }

  order.statusz = normalizedStatus;
  writeLocalStore(store);
  return normalizedStatus;
}

// Rendelés tételei az adatbázisból
async function getOrderItemsWithPrices(orderId) {
  try {
    const [rows] = await pool.query(
      `SELECT COALESCE(t.nev, rt.egyedi_nev, 'Egyedi főzet') AS nev, rt.egysegar, rt.darabszam
       FROM rendeles_tetelek rt
       LEFT JOIN termekek t ON rt.termek_id = t.id
       WHERE rt.rendeles_id = ?`,
      [orderId]
    );
    return rows;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const found = ensureLocalOrders(store).find((o) => Number(o.id) === Number(orderId));
    return found ? found.tetelek : [];
  }
}

// Stripe munkamenet azonosító mentése a rendeléshez
async function setStripeSession(orderId, sessionId) {
  try {
    await pool.query('UPDATE rendelesek SET stripe_session_id = ? WHERE id = ?', [sessionId, orderId]);
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const order = ensureLocalOrders(store).find((o) => Number(o.id) === Number(orderId));
    if (!order) return;
    order.stripe_session_id = sessionId;
    writeLocalStore(store);
  }
}

// Egy rendelés lekérése azonosító alapján
async function getOrderById(orderId) {
  try {
    const [rows] = await pool.query('SELECT * FROM rendelesek WHERE id = ?', [orderId]);
    return rows[0];
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    return ensureLocalOrders(store).find((o) => Number(o.id) === Number(orderId)) || null;
  }
}

// Kifizetettnek jelölés, ekkor ürül a vásárló kosara is.
// Igaz a visszatérés, ha ez a hívás állította kifizetettre (így a számla csak egyszer megy ki,
// akkor is, ha a webhook és a visszatérő oldal egyszerre jelzi a fizetést)
async function markOrderPaid(orderId) {
  try {
    const [result] = await pool.query(
      "UPDATE rendelesek SET fizetes_statusz = 'kifizetve' WHERE id = ? AND fizetes_statusz <> 'kifizetve'",
      [orderId]
    );
    if (result.affectedRows === 0) return false;
    // A kosár ürítésének hibája ne akassza meg a fizetés visszaigazolását
    await pool
      .query(
        'DELETE k FROM kosar_tetelek k JOIN rendelesek r ON r.felhasznalo_id = k.felhasznalo_id WHERE r.id = ?',
        [orderId]
      )
      .catch((cartErr) => console.error('[Hiba - Kosár ürítése fizetés után]:', cartErr.message));
    return true;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const order = ensureLocalOrders(store).find((o) => Number(o.id) === Number(orderId));
    if (!order || order.fizetes_statusz === 'kifizetve') return false;
    order.fizetes_statusz = 'kifizetve';
    clearLocalCart(store, order.felhasznalo_id);
    writeLocalStore(store);
    return true;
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
