import test from 'node:test';
import assert from 'node:assert';
import {
  INGREDIENT_CATEGORIES,
  INGREDIENTS_BY_ID,
  MAX_INGREDIENTS,
  BASE_BREW_PRICE,
  brewPrice,
  canAddIngredient,
} from '../data/ingredients.js';

const { holdfu, tuzopal, sarkanyver, jegkvarc } = INGREDIENTS_BY_ID;

test('ingredients: egyedi azonosítók, érvényes szín és pozitív egész ár', () => {
  const osszes = INGREDIENT_CATEGORIES.flatMap((k) => k.hozzavalok);
  assert.strictEqual(Object.keys(INGREDIENTS_BY_ID).length, osszes.length);
  for (const h of osszes) {
    assert.match(h.szin, /^#[0-9a-f]{6}$/i, h.id);
    assert.ok(Number.isInteger(h.ar) && h.ar > 0, h.id);
  }
  assert.strictEqual(INGREDIENTS_BY_ID.holdfu.kategoria, 'novenyek');
});

test('brewPrice: főzési díj + hozzávalók (mint a szerver priceCustomPotion)', () => {
  assert.strictEqual(brewPrice([]), BASE_BREW_PRICE);
  assert.strictEqual(brewPrice([holdfu]), 20 + 12);
  assert.strictEqual(brewPrice([holdfu, tuzopal, sarkanyver]), 20 + 12 + 34 + 40);
});

test('canAddIngredient: ugyanaz a hozzávaló nem kerülhet kétszer az üstbe', () => {
  assert.strictEqual(canAddIngredient([], holdfu), true);
  assert.strictEqual(canAddIngredient([holdfu], holdfu), false);
  assert.strictEqual(canAddIngredient([holdfu], tuzopal), true);
});

test('canAddIngredient: legfeljebb MAX_INGREDIENTS hozzávaló', () => {
  const tele = [holdfu, tuzopal, sarkanyver];
  assert.strictEqual(tele.length, MAX_INGREDIENTS);
  assert.strictEqual(canAddIngredient(tele, jegkvarc), false);
  assert.strictEqual(canAddIngredient(tele.slice(0, 2), jegkvarc), true);
});
