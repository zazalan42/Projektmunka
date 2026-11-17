// Bemenet ellenőrző függvények tesztjei
const test = require('node:test');
const assert = require('node:assert');
const { parseIntInRange, parseId, cleanString, isValidEmail } = require('./validate');

test('egész szám és számjegyekből álló szöveg elfogadott', () => {
  assert.strictEqual(parseIntInRange(3, 1, 10), 3);
  assert.strictEqual(parseIntInRange('3', 1, 10), 3);
  assert.strictEqual(parseIntInRange(' 7 ', 1, 10), 7);
});

test('tört, tudományos alak, szemét és rossz típus elutasított', () => {
  assert.strictEqual(parseIntInRange(1.5, 1, 10), null);
  assert.strictEqual(parseIntInRange('1.5', 1, 10), null);
  assert.strictEqual(parseIntInRange('1e3', 1, 10000), null);
  assert.strictEqual(parseIntInRange('3abc', 1, 10), null);
  assert.strictEqual(parseIntInRange('', 1, 10), null);
  assert.strictEqual(parseIntInRange(null, 1, 10), null);
  assert.strictEqual(parseIntInRange([3], 1, 10), null);
  assert.strictEqual(parseIntInRange(true, 0, 10), null);
  assert.strictEqual(parseIntInRange(NaN, 0, 10), null);
});

test('a határokon kívüli szám elutasított (negatív, nulla, túl nagy)', () => {
  assert.strictEqual(parseIntInRange(0, 1, 10), null);
  assert.strictEqual(parseIntInRange(-5, 1, 10), null);
  assert.strictEqual(parseIntInRange(11, 1, 10), null);
  assert.strictEqual(parseIntInRange(1e20, 1, 10), null);
  assert.strictEqual(parseIntInRange(0, 0, 10), 0);
});

test('az azonosító csak pozitív egész lehet', () => {
  assert.strictEqual(parseId('12'), 12);
  assert.strictEqual(parseId('1 OR 1=1'), null);
  assert.strictEqual(parseId('-1'), null);
  assert.strictEqual(parseId('0'), null);
  assert.strictEqual(parseId('custom-123'), null);
  assert.strictEqual(parseId(undefined), null);
});

test('a szöveg levágva, a kötelező üres és a túl hosszú elutasított', () => {
  assert.strictEqual(cleanString('  alma  ', 10), 'alma');
  assert.strictEqual(cleanString('   ', 10), null);
  assert.strictEqual(cleanString('a'.repeat(11), 10), null);
  assert.strictEqual(cleanString(123, 10), null);
  assert.strictEqual(cleanString(undefined, 10, { kotelezo: false }), '');
  assert.strictEqual(cleanString(['x'], 10, { kotelezo: false }), null);
});

test('email formátum', () => {
  assert.strictEqual(isValidEmail('bela@kalandozok.hu'), true);
  assert.strictEqual(isValidEmail('nem email'), false);
  assert.strictEqual(isValidEmail('a@b'), false);
  assert.strictEqual(isValidEmail(['a@b.hu']), false);
});
