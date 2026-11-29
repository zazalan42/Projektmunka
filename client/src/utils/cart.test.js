import test from 'node:test';
import assert from 'node:assert';
import {
  parseStoredCart,
  addToLocalCart,
  cartTotal,
  cartCount,
  buildOrderItems,
  buildShippingAddress,
  KARTYA_MIN_EZUST,
} from './cart.js';

const fozet = { id: 3, nev: 'Manaital', ar: 15, keszlet_db: 5, kategoria_nev: 'Varázsitalok' };

test('parseStoredCart: hiányzó vagy hibás tárolt érték üres kosár', () => {
  assert.deepStrictEqual(parseStoredCart(null), []);
  assert.deepStrictEqual(parseStoredCart(''), []);
  assert.deepStrictEqual(parseStoredCart('{nem json'), []);
  assert.deepStrictEqual(parseStoredCart('{"id":1}'), []);
  assert.deepStrictEqual(parseStoredCart('"szoveg"'), []);
});

test('parseStoredCart: a sérült tételeket kihagyja, a jókat megtartja', () => {
  const jo = { id: 1, nev: 'A', ar: 10, mennyiseg: 2 };
  const egyedi = { id: 'custom-1', nev: 'B', ar: '32', mennyiseg: 1, egyedi: true };
  const tarolt = JSON.stringify([
    jo,
    null,
    5,
    { nev: 'nincs id', ar: 1, mennyiseg: 1 },
    { id: 2, ar: 10, mennyiseg: 0 },
    { id: 3, ar: 10, mennyiseg: -1 },
    { id: 4, ar: 10, mennyiseg: 1.5 },
    { id: 5, ar: 10, mennyiseg: '2' },
    { id: 6, ar: 'sok', mennyiseg: 1 },
    { id: 7, mennyiseg: 1 },
    egyedi,
  ]);
  assert.deepStrictEqual(parseStoredCart(tarolt), [jo, egyedi]);
});

test('addToLocalCart: új termék a kosár végére kerül, a termék azonosítójával', () => {
  const eredmeny = addToLocalCart([], fozet, 2);
  assert.deepStrictEqual(eredmeny, [{ ...fozet, termek_id: 3, mennyiseg: 2 }]);
});

test('addToLocalCart: azonos termék darabszáma nő (szöveges és szám id is egyezik)', () => {
  const kosar = [{ ...fozet, id: '3', termek_id: '3', mennyiseg: 1 }, { id: 9, ar: 1, mennyiseg: 1 }];
  const eredmeny = addToLocalCart(kosar, fozet, 2);
  assert.strictEqual(eredmeny.length, 2);
  assert.strictEqual(eredmeny[0].mennyiseg, 3);
  assert.strictEqual(eredmeny[1], kosar[1]);
});

test('addToLocalCart: szerveres tételnél a termek_id alapján keres (az id a kosártételé)', () => {
  const kosar = [{ id: 777, termek_id: 3, felhasznalo_id: 1, ar: 15, keszlet_db: 5, mennyiseg: 1 }];
  const eredmeny = addToLocalCart(kosar, fozet, 1);
  assert.strictEqual(eredmeny.length, 1);
  assert.strictEqual(eredmeny[0].id, 777);
  assert.strictEqual(eredmeny[0].mennyiseg, 2);
});

test('addToLocalCart: a készletnél többet nem tesz a kosárba', () => {
  let kosar = addToLocalCart([], fozet, 4);
  kosar = addToLocalCart(kosar, fozet, 4);
  assert.strictEqual(kosar[0].mennyiseg, 5);
  assert.strictEqual(addToLocalCart([], fozet, 99)[0].mennyiseg, 5);
});

test('addToLocalCart: elfogyott termék nem kerül a kosárba', () => {
  const kosar = [];
  assert.strictEqual(addToLocalCart(kosar, { ...fozet, keszlet_db: 0 }, 1), kosar);
});

test('addToLocalCart: ismeretlen készletnél nincs korlát', () => {
  const { keszlet_db, ...keszletNelkul } = fozet;
  assert.strictEqual(addToLocalCart([], keszletNelkul, 50)[0].mennyiseg, 50);
  assert.strictEqual(addToLocalCart([], { ...fozet, keszlet_db: null }, 50)[0].mennyiseg, 50);
});

test('cartTotal és cartCount: üres kosár, szöveges ár, egyedi főzet', () => {
  assert.strictEqual(cartTotal([]), 0);
  assert.strictEqual(cartCount([]), 0);
  const kosar = [
    { id: 1, ar: 15, mennyiseg: 3 },
    { id: 2, ar: '12', mennyiseg: 2 },
    { id: 'custom-1', ar: 94, mennyiseg: 1, egyedi: true },
  ];
  assert.strictEqual(cartTotal(kosar), 45 + 24 + 94);
  assert.strictEqual(cartCount(kosar), 6);
});

test('buildOrderItems: bolti termék termek_id-val, egyedi főzet a hozzávalókkal, ár nélkül', () => {
  const tetelek = buildOrderItems([
    { id: 777, termek_id: 3, ar: 15, mennyiseg: 2 },
    { id: 4, ar: 10, mennyiseg: 1 },
    { id: 'custom-1', nev: 'Saját', ar: 94, mennyiseg: 2, egyedi: true, osszetevok: ['holdfu', 'tuzopal'], szin: '#fff' },
  ]);
  assert.deepStrictEqual(tetelek, [
    { termek_id: 3, darabszam: 2 },
    { termek_id: 4, darabszam: 1 },
    { egyedi: true, nev: 'Saját', osszetevok: ['holdfu', 'tuzopal'], darabszam: 2 },
  ]);
});

test('buildShippingAddress: tartomány, cím és opcionális megjegyzés', () => {
  assert.strictEqual(buildShippingAddress('Déli Oázis', '  Fő utca 1. '), 'Déli Oázis, Fő utca 1.');
  assert.strictEqual(buildShippingAddress('Déli Oázis', 'Fő utca 1.', '   '), 'Déli Oázis, Fő utca 1.');
  assert.strictEqual(buildShippingAddress('Déli Oázis', 'Fő utca 1.', ' toronyablak '), 'Déli Oázis, Fő utca 1. (toronyablak)');
});

test('buildShippingAddress: a leghosszabb kitöltés is belefér a szerver 500 karakteres korlátjába', () => {
  // A pénztár mezőinek maxLength értékei: cím 390, megjegyzés 80; a leghosszabb tartomány neve
  const tartomanyok = ['Északi Királyság', 'Központi Hercegség', 'Déli Oázis', 'Nyugati Erdővidék'];
  for (const tartomany of tartomanyok) {
    assert.ok(buildShippingAddress(tartomany, 'a'.repeat(390), 'b'.repeat(80)).length <= 500);
  }
});

test('KARTYA_MIN_EZUST: 18 ezüst = 180 Ft, ez a legkisebb összeg a Stripe 175 Ft-os minimuma felett', () => {
  assert.ok(KARTYA_MIN_EZUST * 10 >= 175);
  assert.ok((KARTYA_MIN_EZUST - 1) * 10 < 175);
});
