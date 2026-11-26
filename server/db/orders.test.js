// Rendelés adatbázis modul tesztjei: a helyi tároló és a MySQL ág is, valódi adatbázis és fájlírás nélkül
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

// Hamis kapcsolati pool: 'helyi' módban leállt MySQL-t játszik, 'mysql' módban a kapcsolat kérdéseit naplózza
let mod = 'helyi';
let valasz = () => [[]];
const naplo = [];
const leallt = () => Object.assign(new Error('nincs MySQL'), { code: 'ECONNREFUSED' });
const kapcsolat = {
  query: async (sql, params) => {
    naplo.push({ sql, params });
    return valasz(sql, params);
  },
  beginTransaction: async () => naplo.push({ sql: 'BEGIN' }),
  commit: async () => naplo.push({ sql: 'COMMIT' }),
  rollback: async () => naplo.push({ sql: 'ROLLBACK' }),
  release: () => naplo.push({ sql: 'RELEASE' }),
};
const hamisPool = {
  getConnection: async () => {
    if (mod === 'helyi') throw leallt();
    return kapcsolat;
  },
  query: async (sql, params) => {
    if (mod === 'helyi') throw leallt();
    return kapcsolat.query(sql, params);
  },
  isDbDown: (err) => Boolean(err && err.code === 'ECONNREFUSED'),
};

// Memóriában tartott helyi tároló (a valódi local-store.json érintetlen marad)
let tarolo;
const beir = (modulUt, exports) => {
  const kulcs = require.resolve(modulUt);
  require.cache[kulcs] = { id: kulcs, filename: kulcs, loaded: true, exports };
};
beir(path.join(__dirname, '..', 'db.js'), hamisPool);
beir(path.join(__dirname, 'seed-products.js'), {
  readLocalStore: () => structuredClone(tarolo),
  writeLocalStore: (s) => {
    tarolo = structuredClone(s);
  },
});

const orders = require('./orders');

function alapTarolo() {
  tarolo = {
    products: [
      { id: 1, nev: 'Gyógyital', ar: 15, keszlet_db: 10, aktiv: 1 },
      { id: 2, nev: 'Manaital', ar: 30, keszlet_db: 1, aktiv: 1 },
      { id: 3, nev: 'Régi főzet', ar: 50, keszlet_db: 5, aktiv: 0 },
    ],
    // Egy régi rendelés, hogy ne a mintarendelések töltődjenek be
    orders: [{ id: 1000, felhasznalo_id: 9, statusz: 'Teljesítve', fizetes_statusz: 'nincs', tetelek: [] }],
    cart: [
      { id: 1, felhasznalo_id: 2, termek_id: 1, mennyiseg: 1 },
      { id: 2, felhasznalo_id: 3, termek_id: 2, mennyiseg: 1 },
    ],
  };
  mod = 'helyi';
}
const keszlet = (id) => tarolo.products.find((p) => p.id === id).keszlet_db;
const rendeles = (id) => tarolo.orders.find((o) => o.id === id);
const kosar = (userId) => tarolo.cart.filter((c) => c.felhasznalo_id === userId);

test('helyi tároló: utánvétes rendelés az adatbázis árával számol, levonja a készletet és üríti a kosarat', async () => {
  alapTarolo();
  const { orderId, vegosszeg } = await orders.createOrderTransaction(
    2,
    'Cím 1.',
    '',
    [
      { termek_id: 1, darabszam: 3 },
      { termek_id: null, egyedi_nev: 'Saját főzet', darabszam: 2, egysegar: 32 },
    ],
    'utanvet',
    { vasarloNev: 'Béla', vasarloEmail: 'bela@pelda.hu' }
  );
  assert.strictEqual(vegosszeg, 3 * 15 + 2 * 32);
  assert.strictEqual(keszlet(1), 7);
  assert.strictEqual(rendeles(orderId).fizetes_statusz, 'nincs');
  assert.strictEqual(rendeles(orderId).szamlazasi_cim, 'Cím 1.');
  assert.strictEqual(kosar(2).length, 0);
  assert.strictEqual(kosar(3).length, 1, 'más felhasználó kosara megmarad');
});

test('helyi tároló: kevés készlet (409) vagy inaktív termék (404) esetén semmi nem változik', async () => {
  alapTarolo();
  const elotte = structuredClone(tarolo);
  await assert.rejects(
    orders.createOrderTransaction(2, 'Cím', '', [{ termek_id: 1, darabszam: 2 }, { termek_id: 2, darabszam: 2 }], 'utanvet'),
    { status: 409 }
  );
  await assert.rejects(orders.createOrderTransaction(2, 'Cím', '', [{ termek_id: 3, darabszam: 1 }], 'utanvet'), {
    status: 404,
  });
  await assert.rejects(orders.createOrderTransaction(2, 'Cím', '', [{ termek_id: 99, darabszam: 1 }], 'utanvet'), {
    status: 404,
  });
  assert.deepStrictEqual(tarolo, elotte);
});

test('helyi tároló: kártyás rendelésnél a kosár csak a fizetés után ürül, a számla jelzés egyszer igaz', async () => {
  alapTarolo();
  const { orderId } = await orders.createOrderTransaction(2, 'Cím', '', [{ termek_id: 1, darabszam: 1 }], 'bankkartya');
  assert.strictEqual(rendeles(orderId).fizetes_statusz, 'fizetesre_var');
  assert.strictEqual(kosar(2).length, 1, 'a megszakított fizetés után is megmarad a kosár');

  await orders.setStripeSession(orderId, 'cs_test_1');
  assert.strictEqual((await orders.getOrderById(orderId)).stripe_session_id, 'cs_test_1');

  assert.strictEqual(await orders.markOrderPaid(orderId), true);
  assert.strictEqual(rendeles(orderId).fizetes_statusz, 'kifizetve');
  assert.strictEqual(kosar(2).length, 0);
  assert.strictEqual(kosar(3).length, 1);
  // A webhook és a visszatérő oldal közül csak az első kap igazat
  assert.strictEqual(await orders.markOrderPaid(orderId), false);
  assert.strictEqual(await orders.markOrderPaid(424242), false);
});

test('helyi tároló: törléskor a készlet visszakerül, visszaállításkor újra levonódik (egyszer)', async () => {
  alapTarolo();
  const { orderId } = await orders.createOrderTransaction(
    null,
    'Cím',
    '',
    [{ termek_id: 1, darabszam: 4 }, { termek_id: null, egyedi_nev: 'Egyedi', darabszam: 1, egysegar: 40 }],
    'utanvet'
  );
  assert.strictEqual(keszlet(1), 6);

  assert.strictEqual(await orders.updateOrderStatus(orderId, 'Cancelled'), 'Törölve');
  assert.strictEqual(keszlet(1), 10);
  await orders.updateOrderStatus(orderId, 'Törölve');
  assert.strictEqual(keszlet(1), 10, 'ismételt törlés nem ad vissza még egyszer');

  await orders.updateOrderStatus(orderId, 'Kiszállítva');
  assert.strictEqual(keszlet(1), 6);
  await orders.updateOrderStatus(orderId, 'Teljesítve');
  assert.strictEqual(keszlet(1), 6, 'nem törölt státuszok között nincs készletmozgás');
  assert.strictEqual(rendeles(orderId).statusz, 'Teljesítve');
});

test('helyi tároló: visszaállítás kevés készletnél 409, és semmi nem változik', async () => {
  alapTarolo();
  const { orderId } = await orders.createOrderTransaction(
    null,
    'Cím',
    '',
    [{ termek_id: 1, darabszam: 2 }, { termek_id: 2, darabszam: 1 }],
    'utanvet'
  );
  await orders.updateOrderStatus(orderId, 'Törölve');
  tarolo.products.find((p) => p.id === 2).keszlet_db = 0;
  const elotte = structuredClone(tarolo);

  await assert.rejects(orders.updateOrderStatus(orderId, 'Feldolgozás alatt'), (err) => {
    assert.strictEqual(err.status, 409);
    assert.match(err.message, /Manaital/);
    return true;
  });
  assert.deepStrictEqual(tarolo, elotte);
});

test('helyi tároló: ismeretlen rendelés 404, érvénytelen státusz 400', async () => {
  alapTarolo();
  await assert.rejects(orders.updateOrderStatus(424242, 'Törölve'), { status: 404 });
  await assert.rejects(orders.updateOrderStatus(1001, 'Elveszett'), { status: 400 });
  await assert.rejects(orders.updateOrderStatus(1001, 'constructor'), { status: 400 });
});

test('helyi tároló: üres tárolónál a mintarendelések jönnek létre, a saját lista szűrt', async () => {
  alapTarolo();
  delete tarolo.orders;
  const sajat = await orders.getOrdersByUserId(1);
  assert.deepStrictEqual(sajat.map((o) => o.id), [1003]);
  assert.deepStrictEqual(await orders.getOrdersByUserId(null), []);
  const osszes = await orders.getAllOrdersAdmin();
  assert.deepStrictEqual(osszes.map((o) => o.id), [1001, 1002, 1003]);
  assert.strictEqual((await orders.getOrderItemsWithPrices(1002)).length, 2);
  assert.deepStrictEqual(await orders.getOrderItemsWithPrices(424242), []);
});

// ---------- MySQL ág (hamis kapcsolattal) ----------

function mysqlMod(handler) {
  mod = 'mysql';
  naplo.length = 0;
  valasz = handler;
}
const sqlek = () => naplo.map((n) => n.sql.replace(/\s+/g, ' ').trim());

test('MySQL: a termékek azonosító szerint zárolva, kártyás rendelésnél nincs kosár törlés, commit és release', async () => {
  const termekek = { 1: { id: 1, nev: 'A', ar: 15, keszlet_db: 5, aktiv: 1 }, 2: { id: 2, nev: 'B', ar: 30, keszlet_db: 5, aktiv: 1 } };
  mysqlMod((sql, params) => {
    if (sql.startsWith('SELECT id, nev, ar')) return [[termekek[params[0]]]];
    if (sql.includes('INSERT INTO rendelesek')) return [{ insertId: 77 }];
    return [{ affectedRows: 1 }];
  });
  const eredmeny = await orders.createOrderTransaction(
    5,
    'Cím',
    '',
    [{ termek_id: 2, darabszam: 1 }, { termek_id: 1, darabszam: 2 }],
    'bankkartya'
  );
  assert.deepStrictEqual(eredmeny, { orderId: 77, vegosszeg: 60 });
  const zarolt = naplo.filter((n) => n.sql.includes('FOR UPDATE')).map((n) => n.params[0]);
  assert.deepStrictEqual(zarolt, [1, 2]);
  const insert = naplo.find((n) => n.sql.includes('INSERT INTO rendelesek'));
  assert.deepStrictEqual(insert.params.slice(-3), [60, 'bankkartya', 'fizetesre_var']);
  assert.ok(!sqlek().some((s) => s.includes('kosar_tetelek')));
  assert.deepStrictEqual(sqlek().slice(-2), ['COMMIT', 'RELEASE']);
});

test('MySQL: utánvétnél a kosár a tranzakcióban ürül', async () => {
  mysqlMod((sql) => {
    if (sql.startsWith('SELECT id, nev, ar')) return [[{ id: 1, nev: 'A', ar: 15, keszlet_db: 5, aktiv: 1 }]];
    if (sql.includes('INSERT INTO rendelesek')) return [{ insertId: 78 }];
    return [{ affectedRows: 1 }];
  });
  await orders.createOrderTransaction(5, 'Cím', '', [{ termek_id: 1, darabszam: 1 }], 'utanvet');
  assert.ok(sqlek().includes('DELETE FROM kosar_tetelek WHERE felhasznalo_id = ?'));
});

test('MySQL: kevés készletnél rollback és release, nincs commit', async () => {
  mysqlMod(() => [[{ id: 1, nev: 'A', ar: 15, keszlet_db: 1, aktiv: 1 }]]);
  await assert.rejects(
    orders.createOrderTransaction(5, 'Cím', '', [{ termek_id: 1, darabszam: 2 }], 'utanvet'),
    { status: 409 }
  );
  assert.deepStrictEqual(sqlek().slice(-2), ['ROLLBACK', 'RELEASE']);
  assert.ok(!sqlek().includes('COMMIT'));
});

test('MySQL: visszaállítás kevés készletnél rollback, a státusz nem változik', async () => {
  mysqlMod((sql) => {
    if (sql.startsWith('SELECT statusz')) return [[{ statusz: 'Törölve' }]];
    if (sql.includes('FROM rendeles_tetelek rt')) return [[{ termek_id: 1, darabszam: 3, nev: 'A', keszlet_db: 2 }]];
    return [{ affectedRows: 1 }];
  });
  await assert.rejects(orders.updateOrderStatus(9, 'Kiszállítva'), { status: 409 });
  assert.ok(!sqlek().some((s) => s.startsWith('UPDATE rendelesek')));
  assert.deepStrictEqual(sqlek().slice(-2), ['ROLLBACK', 'RELEASE']);
});

test('MySQL: kifizetettre állításkor ürül a kosár, ismételt hívásnál nem', async () => {
  mysqlMod(() => [{ affectedRows: 1 }]);
  assert.strictEqual(await orders.markOrderPaid(9), true);
  assert.ok(sqlek().some((s) => s.startsWith('DELETE k FROM kosar_tetelek')));

  mysqlMod(() => [{ affectedRows: 0 }]);
  assert.strictEqual(await orders.markOrderPaid(9), false);
  assert.strictEqual(naplo.length, 1);
});

test('MySQL: a kosár ürítésének hibája nem rontja el a fizetés visszaigazolását', async () => {
  mysqlMod((sql) => {
    if (sql.startsWith('DELETE')) throw new Error('zárolási hiba');
    return [{ affectedRows: 1 }];
  });
  const regi = console.error;
  console.error = () => {};
  try {
    assert.strictEqual(await orders.markOrderPaid(9), true);
  } finally {
    console.error = regi;
  }
});
