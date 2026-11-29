// Kosár adatbázis modul tesztjei a helyi JSON tartalékon (leállított MySQL mellett)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

// Ideiglenes tároló, hogy a valódi local-store.json érintetlen maradjon
const TAROLO = path.join(os.tmpdir(), `potion-cart-teszt-${process.pid}.json`);
process.env.LOCAL_STORE_PATH = TAROLO;
const pool = require('../db');
// Minden lekérdezés "leállt MySQL" hibát kap, így a helyi tartalék ág fut
pool.query = async () => { throw Object.assign(new Error('teszt: nincs MySQL'), { code: 'ECONNREFUSED' }); };
const { getCartByUserId, addToCartDB, updateCartItemQuantity, removeCartItem, clearCartDB } = require('./cart');
const { parseId } = require('../utils/validate');

test.after(() => {
  fs.rmSync(TAROLO, { force: true });
  return pool.end().catch(() => {});
});

// A 10-es minta termékből (Főnixhamu) 6 db van készleten
const TERMEK = 10;

test('a kosártétel azonosítója a route-ok által elfogadott tartományban van, és nem ütközik', async () => {
  const [a, b] = await Promise.all([addToCartDB(1, 1, 1), addToCartDB(1, 2, 1)]);
  assert.notStrictEqual(parseId(a), null);
  assert.notStrictEqual(parseId(b), null);
  assert.notStrictEqual(a, b);
  await clearCartDB(1);
});

test('a régi, időbélyeges azonosítójú tétel nem húzza fel az új azonosítókat', async () => {
  const store = JSON.parse(fs.readFileSync(TAROLO, 'utf-8'));
  store.cart = [{ id: 1795711490626, felhasznalo_id: 9, termek_id: 1, mennyiseg: 1 }];
  fs.writeFileSync(TAROLO, JSON.stringify(store));
  const id = await addToCartDB(9, 2, 1);
  assert.strictEqual(id, 1);
  await clearCartDB(9);
});

test('a készletnél több nem kerülhet a kosárba (409), a meglévő mennyiség sem változik', async () => {
  await assert.rejects(addToCartDB(2, TERMEK, 7), { status: 409 });
  const id = await addToCartDB(2, TERMEK, 5);
  await assert.rejects(addToCartDB(2, TERMEK, 2), { status: 409 });
  assert.strictEqual(await addToCartDB(2, TERMEK, 1), id);
  const kosar = await getCartByUserId(2);
  assert.strictEqual(kosar.length, 1);
  assert.strictEqual(kosar[0].mennyiseg, 6);
  assert.strictEqual(kosar[0].nev, 'Főnixhamu Újjászületés Elixír');
});

test('mennyiség módosítása: készlet felett 409, más felhasználó tétele nem található', async () => {
  const [tetel] = await getCartByUserId(2);
  await assert.rejects(updateCartItemQuantity(tetel.id, 2, 50), { status: 409 });
  assert.strictEqual(await updateCartItemQuantity(tetel.id, 1, 2), false);
  assert.strictEqual(await updateCartItemQuantity(tetel.id, 2, 2), true);
  assert.strictEqual((await getCartByUserId(2))[0].mennyiseg, 2);
});

test('törlés: csak a saját tétel törölhető, 0 mennyiség törli a tételt', async () => {
  const [tetel] = await getCartByUserId(2);
  assert.strictEqual(await removeCartItem(tetel.id, 1), false);
  assert.strictEqual(await updateCartItemQuantity(tetel.id, 2, 0), true);
  assert.deepStrictEqual(await getCartByUserId(2), []);
});

test('nem létező vagy inaktív termék nem tehető a kosárba (404)', async () => {
  await assert.rejects(addToCartDB(2, 9999, 1), { status: 404 });
  const store = JSON.parse(fs.readFileSync(TAROLO, 'utf-8'));
  store.products.find((p) => p.id === 3).aktiv = 0;
  fs.writeFileSync(TAROLO, JSON.stringify(store));
  await assert.rejects(addToCartDB(2, 3, 1), { status: 404 });
});
