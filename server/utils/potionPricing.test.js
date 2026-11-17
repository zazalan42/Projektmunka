const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { priceCustomPotion, HOZZAVALO_ARAK } = require('./potionPricing');

test('egyedi főzet ára: főzési díj + hozzávalók', () => {
  assert.strictEqual(priceCustomPotion(['holdfu']), 20 + 12);
  assert.strictEqual(priceCustomPotion(['holdfu', 'tuzopal', 'sarkanyver']), 20 + 12 + 34 + 40);
});

test('érvénytelen hozzávaló lista elutasítva', () => {
  assert.strictEqual(priceCustomPotion([]), null);
  assert.strictEqual(priceCustomPotion('holdfu'), null);
  assert.strictEqual(priceCustomPotion(['holdfu', 'holdfu']), null);
  assert.strictEqual(priceCustomPotion(['holdfu', 'tuzopal', 'jegkvarc', 'obszidian']), null);
  assert.strictEqual(priceCustomPotion(['nincsilyen']), null);
  assert.strictEqual(priceCustomPotion(['constructor']), null);
  assert.strictEqual(priceCustomPotion([{}]), null);
});

test('a szerver árai egyeznek a kliens hozzávaló listájával', () => {
  const kliens = fs.readFileSync(path.join(__dirname, '../../client/src/data/ingredients.js'), 'utf-8');
  const talalatok = [...kliens.matchAll(/id: '([a-z]+)', nev: '[^']*', szin: '[^']*', ar: (\d+)/g)];
  const kliensArak = Object.fromEntries(talalatok.map((m) => [m[1], Number(m[2])]));
  assert.deepStrictEqual(kliensArak, HOZZAVALO_ARAK);
});
