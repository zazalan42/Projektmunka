import test from 'node:test';
import assert from 'node:assert';
import { formatFantasyCurrency } from './currency.js';
import { natEgy } from './errors.js';
import { hexToRgb, rgbToHex, mix, tint, shade, blend } from './color.js';

test('formatFantasyCurrency: arany és ezüst bontás', () => {
  assert.strictEqual(formatFantasyCurrency(312), '31 arany 2 ezüst');
  assert.strictEqual(formatFantasyCurrency(10), '1 arany');
  assert.strictEqual(formatFantasyCurrency(5), '5 ezüst');
  assert.strictEqual(formatFantasyCurrency(1234567), '123456 arany 7 ezüst');
});

test('formatFantasyCurrency: 0, negatív és érvénytelen érték 0 ezüst', () => {
  for (const ertek of [0, -5, -0.4, NaN, undefined, null, 'abc', {}]) {
    assert.strictEqual(formatFantasyCurrency(ertek), '0 ezüst', String(ertek));
  }
});

test('formatFantasyCurrency: szöveges szám és tört kerekítése', () => {
  assert.strictEqual(formatFantasyCurrency('45'), '4 arany 5 ezüst');
  assert.strictEqual(formatFantasyCurrency(12.6), '1 arany 3 ezüst');
  assert.strictEqual(formatFantasyCurrency(0.4), '0 ezüst');
});

test('formatFantasyCurrency: angol nevek, ismeretlen nyelvnél magyar', () => {
  assert.strictEqual(formatFantasyCurrency(312, 'en'), '31 gold 2 silver');
  assert.strictEqual(formatFantasyCurrency(20, 'en'), '2 gold');
  assert.strictEqual(formatFantasyCurrency(0, 'en'), '0 silver');
  assert.strictEqual(formatFantasyCurrency(7, 'de'), '7 ezüst');
});

test('natEgy: nyelvenkénti előtag', () => {
  assert.strictEqual(natEgy('Hiba'), 'Nat 1-et dobtál! – Hiba');
  assert.strictEqual(natEgy('Oops', 'en'), 'You rolled a natural 1! – Oops');
});

test('color: hex átalakítás oda-vissza, rövid alak is', () => {
  assert.deepStrictEqual(hexToRgb('#ffffff'), [255, 255, 255]);
  assert.deepStrictEqual(hexToRgb('#0f0'), [0, 255, 0]);
  assert.deepStrictEqual(hexToRgb('4c3f9e'), [76, 63, 158]);
  assert.strictEqual(rgbToHex([76, 63, 158]), '#4c3f9e');
  assert.strictEqual(rgbToHex([0.4, 254.6, 9]), '#00ff09');
});

test('color: keverés, világosítás, sötétítés', () => {
  assert.strictEqual(mix('#000000', '#ffffff', 0), '#000000');
  assert.strictEqual(mix('#000000', '#ffffff', 1), '#ffffff');
  assert.strictEqual(mix('#000000', '#ffffff', 0.5), '#808080');
  assert.strictEqual(tint('#000000', 1), '#ffffff');
  assert.strictEqual(shade('#ffffff', 1), '#000000');
});

test('color: blend átlagol, üres listánál az alapszín', () => {
  assert.strictEqual(blend([]), '#4c3f9e');
  assert.strictEqual(blend([], '#123456'), '#123456');
  assert.strictEqual(blend(['#ff0000']), '#ff0000');
  assert.strictEqual(blend(['#ff0000', '#0000ff']), '#800080');
});
