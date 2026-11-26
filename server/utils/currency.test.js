// Arany/ezüst átváltás tesztjei (1 arany = 10 ezüst)
const test = require('node:test');
const assert = require('node:assert');
const { convertSilverToGoldAndSilver } = require('./currency');

test('arany és ezüst együtt, csak arany, csak ezüst', () => {
  assert.deepStrictEqual(convertSilverToGoldAndSilver(125), { gold: 12, silver: 5, totalSilver: 125, formatted: '12 arany 5 ezüst' });
  assert.strictEqual(convertSilverToGoldAndSilver(30).formatted, '3 arany');
  assert.strictEqual(convertSilverToGoldAndSilver(7).formatted, '7 ezüst');
});

test('nulla, szöveges szám és érvénytelen bemenet', () => {
  assert.strictEqual(convertSilverToGoldAndSilver(0).formatted, '0 ezüst');
  assert.strictEqual(convertSilverToGoldAndSilver('45').formatted, '4 arany 5 ezüst');
  assert.deepStrictEqual(convertSilverToGoldAndSilver('abc'), { gold: 0, silver: 0, totalSilver: 0, formatted: '0 ezüst' });
  assert.strictEqual(convertSilverToGoldAndSilver(undefined).totalSilver, 0);
});
