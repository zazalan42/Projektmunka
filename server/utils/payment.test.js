// Fizetési segédfüggvények tesztjei
const test = require('node:test');
const assert = require('node:assert');
const { ezustToHufMinor, buildStripeLineItems, isSessionPaidForOrder, isTestKey } = require('./payment');

test('312 ezüst 312000 minor egység (1 ezüst = 10 Ft)', () => {
  assert.strictEqual(ezustToHufMinor(312), 312000);
});

test('a Stripe tételek a darabszámot és a nevet is tartalmazzák', () => {
  const tetelek = buildStripeLineItems([
    { nev: 'Kis gyógyital', egysegar: 12, darabszam: 2 },
    { nev: 'Manaital', egysegar: 30, darabszam: 1 }
  ]);
  assert.strictEqual(tetelek.length, 2);
  assert.strictEqual(tetelek[0].quantity, 2);
  assert.strictEqual(tetelek[0].price_data.currency, 'huf');
  assert.strictEqual(tetelek[0].price_data.product_data.name, 'Kis gyógyital');
  assert.strictEqual(tetelek[0].price_data.unit_amount, 12000);
  assert.strictEqual(tetelek[1].price_data.unit_amount, 30000);
});

test('kifizetett session egyező rendelésszámmal elfogadott', () => {
  assert.strictEqual(isSessionPaidForOrder({ payment_status: 'paid', metadata: { order_id: '7' } }, 7), true);
});

test('kifizetetlen session elutasított', () => {
  assert.strictEqual(isSessionPaidForOrder({ payment_status: 'unpaid', metadata: { order_id: '7' } }, 7), false);
});

test('másik rendeléshez tartozó session elutasított', () => {
  assert.strictEqual(isSessionPaidForOrder({ payment_status: 'paid', metadata: { order_id: '8' } }, 7), false);
});

test('metadata nélküli session elutasított', () => {
  assert.strictEqual(isSessionPaidForOrder({ payment_status: 'paid' }, 7), false);
});

test('csak teszt kulcs fogadható el', () => {
  assert.strictEqual(isTestKey('sk_test_abc'), true);
  assert.strictEqual(isTestKey('rk_test_abc'), true);
  assert.strictEqual(isTestKey('sk_live_abc'), false);
  assert.strictEqual(isTestKey('rk_live_abc'), false);
  assert.strictEqual(isTestKey(''), false);
  assert.strictEqual(isTestKey(undefined), false);
});
