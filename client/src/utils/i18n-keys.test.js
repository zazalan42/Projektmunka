import test from 'node:test';
import assert from 'node:assert';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// A fordítási szótár egy JSX fájlban van, ezért szövegként olvassuk be (node alatt nem importálható).
// Ellenőrizzük, hogy minden t('...') kulcs megvan mindkét nyelven, és a két nyelv kulcsai egyeznek.
const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');
const szotarForras = readFileSync(join(SRC, 'context', 'ThemeLangContext.jsx'), 'utf8');

function nyelvKulcsai(lang) {
  const kezdet = szotarForras.indexOf(`\n  ${lang}: {`);
  const veg = szotarForras.indexOf('\n  },', kezdet);
  assert.ok(kezdet !== -1 && veg !== -1, `Nem található a(z) ${lang} szótár`);
  const kulcsok = [...szotarForras.slice(kezdet, veg).matchAll(/^\s*'([^']+)':/gm)].map((m) => m[1]);
  return kulcsok;
}

function jsxFajlok(mappa) {
  return readdirSync(mappa).flatMap((nev) => {
    const ut = join(mappa, nev);
    if (statSync(ut).isDirectory()) return jsxFajlok(ut);
    return /\.(jsx?|tsx?)$/.test(nev) && !nev.endsWith('.test.js') ? [ut] : [];
  });
}

const hu = nyelvKulcsai('hu');
const en = nyelvKulcsai('en');

test('i18n: nincs kétszer felvett kulcs egy nyelven belül', () => {
  for (const [nev, kulcsok] of [['hu', hu], ['en', en]]) {
    const dupla = kulcsok.filter((k, i) => kulcsok.indexOf(k) !== i);
    assert.deepStrictEqual(dupla, [], `Duplikált ${nev} kulcsok`);
  }
});

test('i18n: a magyar és az angol szótár kulcsai megegyeznek', () => {
  const huSet = new Set(hu);
  const enSet = new Set(en);
  assert.deepStrictEqual(hu.filter((k) => !enSet.has(k)), [], 'Csak magyarul létező kulcsok');
  assert.deepStrictEqual(en.filter((k) => !huSet.has(k)), [], 'Csak angolul létező kulcsok');
});

test('i18n: minden használt t() kulcs létezik mindkét nyelven', () => {
  const huSet = new Set(hu);
  const enSet = new Set(en);
  const hianyzo = [];
  for (const fajl of jsxFajlok(SRC)) {
    const forras = readFileSync(fajl, 'utf8');
    for (const m of forras.matchAll(/\bt\(\s*['"]([^'"]+)['"]/g)) {
      if (!huSet.has(m[1]) || !enSet.has(m[1])) hianyzo.push(`${fajl.slice(SRC.length + 1)}: ${m[1]}`);
    }
  }
  assert.deepStrictEqual(hianyzo, []);
});
