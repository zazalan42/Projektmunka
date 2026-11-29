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

// Webhook események kezelése
const { webhookOrderAction } = require('./payment');
const varakozo = { id: 7, stripe_session_id: 'cs_1', fizetes_statusz: 'fizetesre_var', statusz: 'Feldolgozás alatt' };
const esemeny = (type, session) => ({
  type,
  data: { object: { id: 'cs_1', payment_status: 'paid', metadata: { order_id: '7' }, ...session } },
});

test('webhook: sikeres fizetés után a rendelés kifizetett lesz', () => {
  assert.strictEqual(webhookOrderAction(esemeny('checkout.session.completed'), varakozo), 'kifizetve');
  assert.strictEqual(webhookOrderAction(esemeny('checkout.session.async_payment_succeeded'), varakozo), 'kifizetve');
});

test('webhook: befejezett, de még nem fizetett munkamenet nem módosít', () => {
  assert.strictEqual(webhookOrderAction(esemeny('checkout.session.completed', { payment_status: 'unpaid' }), varakozo), null);
});

test('webhook: lejárt fizetésnél a rendelés törlődik', () => {
  assert.strictEqual(webhookOrderAction(esemeny('checkout.session.expired', { payment_status: 'unpaid' }), varakozo), 'torles');
});

test('webhook: másik munkamenet eseménye nem módosítja a rendelést', () => {
  assert.strictEqual(webhookOrderAction(esemeny('checkout.session.completed', { id: 'cs_masik' }), varakozo), null);
});

test('webhook: már kifizetett vagy törölt rendelés nem változik', () => {
  const kifizetett = { ...varakozo, fizetes_statusz: 'kifizetve' };
  assert.strictEqual(webhookOrderAction(esemeny('checkout.session.completed'), kifizetett), null);
  assert.strictEqual(webhookOrderAction(esemeny('checkout.session.expired'), kifizetett), null);
  const torolt = { ...varakozo, statusz: 'Törölve' };
  assert.strictEqual(webhookOrderAction(esemeny('checkout.session.expired'), torolt), null);
});

test('webhook: ismeretlen esemény vagy hiányzó rendelés figyelmen kívül marad', () => {
  assert.strictEqual(webhookOrderAction(esemeny('payment_intent.created'), varakozo), null);
  assert.strictEqual(webhookOrderAction(esemeny('checkout.session.completed'), null), null);
});

const { meetsStripeMinimum } = require('./payment');

test('Stripe minimum: 18 ezüst (180 Ft) fizethető kártyával, 17 ezüst (170 Ft) nem', () => {
  assert.strictEqual(meetsStripeMinimum(18), true);
  assert.strictEqual(meetsStripeMinimum(17), false);
  assert.strictEqual(meetsStripeMinimum(15), false);
});
