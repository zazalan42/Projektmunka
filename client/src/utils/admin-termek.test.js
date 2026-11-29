import test from 'node:test';
import assert from 'node:assert';
import { ujTermekAdat, arKeszletEllenorzes } from './admin-termek.js';

const urlap = {
  nev: '  Láthatatlanság Elixírje ',
  kategoriaId: '3',
  ar: '25',
  keszlet: '20',
  leiras: ' Hatás... ',
  kepUrl: '',
};

test('ujTermekAdat: levágja a szövegeket, számmá alakítja a mezőket, üres képnél nem küld kep_url-t', () => {
  assert.deepStrictEqual(ujTermekAdat(urlap), {
    nev: 'Láthatatlanság Elixírje',
    kategoria_id: 3,
    ar: 25,
    keszlet_db: 20,
    leiras: 'Hatás...',
    kep_url: undefined,
  });
});

test('ujTermekAdat: a number mező "1e3" értéke 1000 (a parseInt 1-et adott)', () => {
  const adat = ujTermekAdat({ ...urlap, ar: '1e3', keszlet: '5e1' });
  assert.strictEqual(adat.ar, 1000);
  assert.strictEqual(adat.keszlet_db, 50);
});

test('ujTermekAdat: kezdőértékként szám is jöhet, kategória nélkül null', () => {
  const adat = ujTermekAdat({ ...urlap, ar: 25, keszlet: 0, kategoriaId: '', kepUrl: ' https://a.hu/k.png ' });
  assert.strictEqual(adat.ar, 25);
  assert.strictEqual(adat.keszlet_db, 0);
  assert.strictEqual(adat.kategoria_id, null);
  assert.strictEqual(adat.kep_url, 'https://a.hu/k.png');
});

test('ujTermekAdat: törtszámot nem kerekít csendben (a szerver elutasítja)', () => {
  assert.strictEqual(ujTermekAdat({ ...urlap, ar: '12.7' }).ar, 12.7);
});

test('arKeszletEllenorzes: érvényes értékek', () => {
  assert.deepStrictEqual(arKeszletEllenorzes('45', '0'), { ar: 45, keszlet_db: 0 });
  assert.deepStrictEqual(arKeszletEllenorzes('1', '7'), { ar: 1, keszlet_db: 7 });
  assert.deepStrictEqual(arKeszletEllenorzes(' 2e2 ', '10'), { ar: 200, keszlet_db: 10 });
});

test('arKeszletEllenorzes: üres készlet mező nem 0, hanem hiba', () => {
  assert.strictEqual(arKeszletEllenorzes('45', ''), null);
  assert.strictEqual(arKeszletEllenorzes('45', '   '), null);
  assert.strictEqual(arKeszletEllenorzes('', '3'), null);
});

test('arKeszletEllenorzes: nulla vagy negatív ár, negatív készlet, tört és szöveg hibás', () => {
  for (const [ar, keszlet] of [['0', '1'], ['-5', '1'], ['5', '-1'], ['4.5', '1'], ['5', '1.5'], ['abc', '1'], ['5', 'x']]) {
    assert.strictEqual(arKeszletEllenorzes(ar, keszlet), null, `${ar} / ${keszlet}`);
  }
});
