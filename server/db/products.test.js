// Termék és seed modul tesztjei a helyi JSON tartalékon (leállított MySQL mellett)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

// Ideiglenes tároló, hogy a valódi local-store.json érintetlen maradjon
const TAROLO = path.join(os.tmpdir(), `potion-products-teszt-${process.pid}.json`);
process.env.LOCAL_STORE_PATH = TAROLO;
const pool = require('../db');
// Minden lekérdezés "leállt MySQL" hibát kap, így a helyi tartalék ág fut
pool.query = async () => { throw Object.assign(new Error('teszt: nincs MySQL'), { code: 'ECONNREFUSED' }); };
const { getAllProducts, getProductById, searchProducts, createProduct, updateProduct, deactivateProduct } = require('./products');
const { seedProducts } = require('./seed-products');

const olvas = () => JSON.parse(fs.readFileSync(TAROLO, 'utf-8'));

test.after(() => {
  fs.rmSync(TAROLO, { force: true });
  return pool.end().catch(() => {});
});

test('új termék: alapértelmezett kategória és készlet, a kategória neve a tárolóból jön', async () => {
  const id = await createProduct({ nev: 'Teszt Főzet', ar: 12 });
  assert.strictEqual(id, 16);
  const p = await getProductById(id);
  assert.deepStrictEqual([p.ar, p.keszlet_db, p.kategoria_id, p.kategoria_nev, p.leiras], [12, 0, 2, 'Varázsitalok', '']);
});

test('nem létező kategória: ugyanaz a hiba, mint a MySQL idegen kulcsánál (a route 400-at ad)', async () => {
  await assert.rejects(createProduct({ nev: 'X', ar: 1, kategoria_id: 99 }), { code: 'ER_NO_REFERENCED_ROW_2' });
  await assert.rejects(updateProduct(1, { ar: 2, kategoria_id: 99 }), { code: 'ER_NO_REFERENCED_ROW_2' });
  // A hibás módosítás semmit nem írt át
  assert.strictEqual((await getProductById(1)).ar, 15);
  assert.strictEqual(olvas().products.length, 16);
});

test('részleges módosítás: a meg nem adott mezők megmaradnak, a kategória neve frissül', async () => {
  assert.strictEqual(await updateProduct(1, { ar: 20, kategoria_id: 3 }), true);
  const p = await getProductById(1);
  assert.deepStrictEqual([p.nev, p.ar, p.keszlet_db, p.kategoria_nev], ['Kisebb Gyógyító Főzet', 20, 60, 'Olajak']);
  assert.strictEqual(await updateProduct(9999, { ar: 1 }), false);
});

test('inaktiválás után a termék eltűnik a listából, a keresésből és a részletes nézetből', async () => {
  assert.strictEqual(await deactivateProduct(16), true);
  assert.strictEqual(await deactivateProduct(9999), false);
  assert.strictEqual(await getProductById(16), null);
  assert.strictEqual((await getAllProducts()).some((p) => p.id === 16), false);
  assert.deepStrictEqual(await searchProducts('Teszt Főzet'), []);
  assert.deepStrictEqual((await getAllProducts(3)).map((p) => p.id), [1, 5, 11, 12]);
});

test('a minta termékek betöltése nem törli a felhasználókat, kosarakat, rendeléseket és blogokat', async () => {
  const store = olvas();
  Object.assign(store, { users: [{ id: 1 }], cart: [{ id: 1 }], orders: [{ id: 1001 }], blogs: [{ id: 1 }] });
  fs.writeFileSync(TAROLO, JSON.stringify(store));

  const eredmeny = await seedProducts();
  assert.strictEqual(eredmeny.source, 'local-store');
  const utana = olvas();
  assert.deepStrictEqual([utana.users, utana.cart, utana.orders, utana.blogs], [[{ id: 1 }], [{ id: 1 }], [{ id: 1001 }], [{ id: 1 }]]);
  // A minta termék visszaáll, a saját (inaktív) termék megmarad
  assert.strictEqual(utana.products.find((p) => p.id === 1).ar, 15);
  assert.strictEqual(utana.products.find((p) => p.id === 16).aktiv, 0);
});

test('a seed a valódi SQL hibát nem nyeli el sikerként', async () => {
  const eredeti = pool.query;
  pool.query = async () => { throw Object.assign(new Error('teszt: hibás SQL'), { code: 'ER_PARSE_ERROR' }); };
  try {
    await assert.rejects(seedProducts(), { code: 'ER_PARSE_ERROR' });
  } finally {
    pool.query = eredeti;
  }
});

test('termékek nélküli tárolónál csak a termékek pótlódnak, a többi adat megmarad', () => {
  const { readLocalStore } = require('./seed-products');
  fs.writeFileSync(TAROLO, JSON.stringify({ products: [], categories: [], users: [{ id: 1 }], orders: [{ id: 1001 }] }));
  const store = readLocalStore();
  assert.ok(store.products.length > 0);
  assert.ok(store.categories.length > 0);
  assert.deepStrictEqual([store.users, store.orders], [[{ id: 1 }], [{ id: 1001 }]]);
});
