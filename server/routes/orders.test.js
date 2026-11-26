// Rendelés, fizetés és Stripe webhook végpontok tesztjei egy alkalmi porton futó szerverrel.
// A MySQL leállt (helyi tároló a memóriában), a Stripe és a számlaküldés hamisítva: semmi nem megy ki a hálózatra.
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const express = require('express');
const Stripe = require('stripe');

process.env.JWT_SECRET = 'teszt-titok';
const WEBHOOK_TITOK = 'whsec_teszt';

const beir = (modulUt, exports) => {
  const kulcs = require.resolve(modulUt);
  require.cache[kulcs] = { id: kulcs, filename: kulcs, loaded: true, exports };
};
const leallt = async () => {
  throw Object.assign(new Error('nincs MySQL'), { code: 'ECONNREFUSED' });
};
beir(path.join(__dirname, '..', 'db.js'), {
  getConnection: leallt,
  query: leallt,
  isDbDown: (err) => Boolean(err && err.code === 'ECONNREFUSED'),
});
let tarolo;
beir(path.join(__dirname, '..', 'db', 'seed-products.js'), {
  readLocalStore: () => structuredClone(tarolo),
  writeLocalStore: (s) => {
    tarolo = structuredClone(s);
  },
});

// A route-ok betöltéskor veszik át a függvényeket, ezért előtte cseréljük őket
const szamlak = [];
require('../utils/invoice').sendOrderInvoice = (orderId) => {
  szamlak.push(orderId);
  return Promise.resolve(true);
};
let stripeHiba = null;
let letrehozottMunkamenetek = [];
let lekertMunkamenet = null;
const hamisStripe = {
  checkout: {
    sessions: {
      create: async (adat) => {
        if (stripeHiba) throw stripeHiba;
        letrehozottMunkamenetek.push(adat);
        return { id: 'cs_test_' + letrehozottMunkamenetek.length, url: 'https://checkout.stripe.com/c/pay/teszt' };
      },
      retrieve: async () => lekertMunkamenet,
    },
  },
};
let stripeBeallitva = true;
require('../utils/payment').getStripe = () => {
  if (!stripeBeallitva) throw new Error('Hiányzik a STRIPE_API_KEY beállítás');
  return hamisStripe;
};

const { signToken } = require('../middleware/auth');
const app = express();
app.use('/api/stripe', require('./stripeWebhook'));
app.use(express.json());
app.use('/api/orders', require('./orders'));

let alap;
let szerver;
test.before(async () => {
  szerver = app.listen(0);
  await new Promise((r) => szerver.once('listening', r));
  alap = `http://127.0.0.1:${szerver.address().port}/api`;
});
test.after(() => szerver.close());

const adminToken = signToken({ id: 1, nev: 'Admin', email: 'admin@pelda.hu', szerepkor: 'admin' });
const belaToken = signToken({ id: 2, nev: 'Béla', email: 'bela@pelda.hu', szerepkor: 'felhasznalo' });

function alapTarolo() {
  tarolo = {
    products: [
      { id: 1, nev: 'Gyógyital', ar: 15, keszlet_db: 10, aktiv: 1 },
      { id: 2, nev: 'Sárkányvér', ar: 85, keszlet_db: 5, aktiv: 1 },
    ],
    orders: [{ id: 1000, felhasznalo_id: 9, statusz: 'Teljesítve', fizetes_statusz: 'nincs', tetelek: [] }],
    cart: [{ id: 1, felhasznalo_id: 2, termek_id: 1, mennyiseg: 1 }],
    users: [
      { id: 1, nev: 'Admin', email: 'admin@pelda.hu', szerepkor: 'admin' },
      { id: 2, nev: 'Béla', email: 'bela@pelda.hu', szerepkor: 'felhasznalo' },
    ],
  };
  szamlak.length = 0;
  letrehozottMunkamenetek = [];
  stripeHiba = null;
  stripeBeallitva = true;
  lekertMunkamenet = null;
}
const keszlet = (id) => tarolo.products.find((p) => p.id === id).keszlet_db;
const rendeles = (id) => tarolo.orders.find((o) => o.id === id);

async function kuld(utvonal, { method = 'POST', body, token, nyers, fejlec = {} } = {}) {
  const headers = { 'Content-Type': 'application/json', ...fejlec };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(alap + utvonal, { method, headers, body: nyers ?? JSON.stringify(body) });
  return { status: res.status, data: await res.json().catch(() => null) };
}
const rendel = (body, token) => kuld('/orders', { body: { szallitasiCim: 'Ezüsterdő 1.', ...body }, token });

test('rendelés: hibás tétellisták és mezők 400-at adnak, és nem jön létre rendelés', async () => {
  alapTarolo();
  const elotte = structuredClone(tarolo);
  const rosszak = [
    {},
    { items: [] },
    { items: 'x' },
    { items: [{ termek_id: 1 }], szallitasiCim: '' },
    { items: [{ termek_id: 1 }], szallitasiCim: 12 },
    { items: [null] },
    { items: [[1]] },
    { items: [{ termek_id: 1, darabszam: 0 }] },
    { items: [{ termek_id: 1, darabszam: -2 }] },
    { items: [{ termek_id: 1, darabszam: 1.5 }] },
    { items: [{ termek_id: 1, darabszam: 1000 }] },
    { items: [{ termek_id: 1, darabszam: '1e3' }] },
    { items: [{ termek_id: 1, darabszam: 600 }, { termek_id: 1, darabszam: 400 }] },
    { items: [{ termek_id: 'abc' }] },
    { items: [{ termek_id: -1 }] },
    { items: Array.from({ length: 51 }, () => ({ termek_id: 1 })) },
    { items: [{ egyedi: true, nev: 'Főzet', osszetevok: ['holdfu', 'holdfu'] }] },
    { items: [{ egyedi: true, nev: '', osszetevok: ['holdfu'] }] },
    { items: [{ egyedi: true, nev: 'x'.repeat(101), osszetevok: ['holdfu'] }] },
    { items: [{ termek_id: 1 }], vasarloEmail: 'nem-email' },
    { items: [{ termek_id: 1 }], vasarloNev: 'x'.repeat(101) },
    { items: [{ termek_id: 1 }], fizetesiMod: 'bitcoin' },
  ];
  for (const body of rosszak) {
    const { status } = await rendel(body);
    assert.strictEqual(status, 400, JSON.stringify(body).slice(0, 80));
  }
  const tomb = await kuld('/orders', { nyers: '[1,2]' });
  assert.strictEqual(tomb.status, 400);
  assert.deepStrictEqual(tarolo, elotte);
  assert.strictEqual(szamlak.length, 0);
});

test('rendelés: az ár a szerverről jön, az azonos tételek összeadódnak, utánvétnél azonnal megy a számla', async () => {
  alapTarolo();
  const { status, data } = await rendel(
    {
      vasarloNev: 'Lilla',
      vasarloEmail: 'lilla@pelda.hu',
      items: [
        { termek_id: 1, darabszam: 2, ar: 1 },
        { id: '1', mennyiseg: '3' },
        { egyedi: true, nev: 'Holdfény', osszetevok: ['holdfu', 'tuzopal'], darabszam: 2, ar: 1 },
      ],
      vegosszeg: 1,
    },
    belaToken
  );
  assert.strictEqual(status, 201);
  // 5 x 15 + 2 x (20 + 12 + 34)
  assert.strictEqual(data.vegosszeg, 75 + 132);
  assert.strictEqual(keszlet(1), 5);
  const o = rendeles(data.orderId);
  assert.strictEqual(o.felhasznalo_id, 2);
  assert.strictEqual(o.vasarlo_email, 'lilla@pelda.hu');
  assert.strictEqual(o.tetelek.length, 2);
  assert.deepStrictEqual(szamlak, [data.orderId]);
  assert.strictEqual(tarolo.cart.length, 0);
});

test('rendelés: kevés készletnél 409, ismeretlen terméknél 404, a felhasználó adatai a tokenből jönnek', async () => {
  alapTarolo();
  assert.strictEqual((await rendel({ items: [{ termek_id: 2, darabszam: 6 }] })).status, 409);
  assert.strictEqual((await rendel({ items: [{ termek_id: 99 }] })).status, 404);
  const { data } = await rendel({ items: [{ termek_id: 1 }] }, belaToken);
  assert.strictEqual(rendeles(data.orderId).vasarlo_nev, 'Béla');
  assert.strictEqual(rendeles(data.orderId).vasarlo_email, 'bela@pelda.hu');
  // Lejárt/hamis token: vendégként megy át
  const vendeg = await rendel({ items: [{ termek_id: 1 }] }, 'hamis.token');
  assert.strictEqual(vendeg.status, 201);
  assert.strictEqual(rendeles(vendeg.data.orderId).felhasznalo_id, null);
});

test('kártyás rendelés: beállítatlan Stripe esetén 503, és nem jön létre rendelés', async () => {
  alapTarolo();
  stripeBeallitva = false;
  const { status } = await rendel({ items: [{ termek_id: 2 }], fizetesiMod: 'bankkartya' });
  assert.strictEqual(status, 503);
  assert.strictEqual(tarolo.orders.length, 1);
  assert.strictEqual(keszlet(2), 5);
});

test('kártyás rendelés a minimum alatt: 400, a rendelés törölve, a készlet és a kosár megmarad', async () => {
  alapTarolo();
  const { status, data } = await rendel({ items: [{ termek_id: 1, darabszam: 1 }], fizetesiMod: 'bankkartya' }, belaToken);
  assert.strictEqual(status, 400);
  assert.match(data.error, /18 ezüst/);
  assert.strictEqual(keszlet(1), 10, 'a törölt rendelés készlete visszakerül');
  assert.strictEqual(tarolo.orders[0].statusz, 'Törölve');
  assert.strictEqual(tarolo.cart.length, 1, 'a sikertelen fizetés nem üríti a kosarat');
  assert.strictEqual(letrehozottMunkamenetek.length, 0);
  assert.strictEqual(szamlak.length, 0);
});

test('kártyás rendelés: Stripe hiba esetén 502, a rendelés törölve, a készlet visszakerül', async () => {
  alapTarolo();
  stripeHiba = new Error('Stripe nem elérhető');
  const regi = console.error;
  console.error = () => {};
  try {
    const { status } = await rendel({ items: [{ termek_id: 2, darabszam: 2 }], fizetesiMod: 'bankkartya' });
    assert.strictEqual(status, 502);
  } finally {
    console.error = regi;
  }
  assert.strictEqual(keszlet(2), 5);
  assert.strictEqual(tarolo.orders[0].statusz, 'Törölve');
});

// Kártyás rendelés indítása, visszaadja a rendelés azonosítóját és a munkamenet azonosítót
async function kartyasRendeles(token) {
  const { status, data } = await rendel({ items: [{ termek_id: 2, darabszam: 2 }], fizetesiMod: 'bankkartya' }, token);
  assert.strictEqual(status, 201);
  return { orderId: data.orderId, sessionId: rendeles(data.orderId).stripe_session_id, data };
}

test('kártyás rendelés: Stripe munkamenet a szerver áraival, a kosár a fizetésig megmarad', async () => {
  alapTarolo();
  const { orderId, sessionId, data } = await kartyasRendeles(belaToken);
  assert.strictEqual(data.checkoutUrl, 'https://checkout.stripe.com/c/pay/teszt');
  assert.strictEqual(data.vegosszeg, 170);
  assert.strictEqual(sessionId, 'cs_test_1');
  const munkamenet = letrehozottMunkamenetek[0];
  assert.strictEqual(munkamenet.metadata.order_id, String(orderId));
  assert.strictEqual(munkamenet.line_items[0].quantity, 2);
  assert.strictEqual(munkamenet.line_items[0].price_data.unit_amount, 85000);
  assert.match(munkamenet.success_url, new RegExp(`order=${orderId}&session_id=\\{CHECKOUT_SESSION_ID\\}`));
  assert.strictEqual(rendeles(orderId).fizetes_statusz, 'fizetesre_var');
  assert.strictEqual(keszlet(2), 3);
  assert.strictEqual(tarolo.cart.length, 1);
  assert.strictEqual(szamlak.length, 0, 'fizetés előtt nincs számla');
});

test('kártyás rendelés: vesszős CLIENT_URL listából az első címre tér vissza a Stripe', async () => {
  alapTarolo();
  const regiUrl = process.env.CLIENT_URL;
  process.env.CLIENT_URL = 'https://bolt.pelda.hu, http://localhost:5173';
  try {
    await kartyasRendeles(belaToken);
    const munkamenet = letrehozottMunkamenetek[0];
    assert.ok(munkamenet.success_url.startsWith('https://bolt.pelda.hu/rendeles-sikeres?'), munkamenet.success_url);
    assert.strictEqual(munkamenet.cancel_url, 'https://bolt.pelda.hu/checkout');
  } finally {
    if (regiUrl === undefined) delete process.env.CLIENT_URL;
    else process.env.CLIENT_URL = regiUrl;
  }
});

test('fizetés visszaigazolás: hibás azonosítók, kifizetetlen munkamenet, majd egyszeri számla', async () => {
  alapTarolo();
  const { orderId, sessionId } = await kartyasRendeles(belaToken);
  const megerosit = (id, body) => kuld(`/orders/${id}/confirm-payment`, { body });

  assert.strictEqual((await megerosit('abc', { sessionId })).status, 404);
  assert.strictEqual((await megerosit(424242, { sessionId })).status, 404);
  assert.strictEqual((await megerosit(orderId, {})).status, 400);
  assert.strictEqual((await megerosit(orderId, { sessionId: ['cs_test_1'] })).status, 400);
  assert.strictEqual((await megerosit(orderId, { sessionId: 'cs_test_masik' })).status, 400);

  lekertMunkamenet = { id: sessionId, payment_status: 'unpaid', metadata: { order_id: String(orderId) } };
  assert.strictEqual((await megerosit(orderId, { sessionId })).status, 400);
  // Másik rendelés kifizetett munkamenete nem fogadható el
  lekertMunkamenet = { id: sessionId, payment_status: 'paid', metadata: { order_id: '999' } };
  assert.strictEqual((await megerosit(orderId, { sessionId })).status, 400);
  assert.strictEqual(rendeles(orderId).fizetes_statusz, 'fizetesre_var');

  lekertMunkamenet = { id: sessionId, payment_status: 'paid', metadata: { order_id: String(orderId) } };
  const elso = await megerosit(orderId, { sessionId });
  assert.strictEqual(elso.status, 200);
  assert.strictEqual(rendeles(orderId).fizetes_statusz, 'kifizetve');
  assert.strictEqual(tarolo.cart.length, 0, 'sikeres fizetés után ürül a kosár');
  const masodik = await megerosit(orderId, { sessionId });
  assert.strictEqual(masodik.status, 200);
  assert.deepStrictEqual(szamlak, [orderId]);
});

test('fizetés visszaigazolás: kifizetett rendelés állapota munkamenet azonosító nélkül nem kérdezhető le', async () => {
  alapTarolo();
  tarolo.orders.push({ id: 1001, statusz: 'Kiszállítva', fizetesi_mod: 'bankkartya', fizetes_statusz: 'kifizetve', stripe_session_id: 'cs_titkos', tetelek: [] });
  assert.strictEqual((await kuld('/orders/1001/confirm-payment', { body: {} })).status, 400);
  assert.strictEqual((await kuld('/orders/1001/confirm-payment', { body: { sessionId: 'cs_talalt' } })).status, 400);
  assert.strictEqual((await kuld('/orders/1001/confirm-payment', { body: { sessionId: 'cs_titkos' } })).status, 200);
});

// Stripe által aláírt webhook kérés (hamis titokkal)
function webhook(tipus, session, { titok = WEBHOOK_TITOK } = {}) {
  const payload = JSON.stringify({ id: 'evt_1', type: tipus, data: { object: session } });
  const header = Stripe.webhooks.generateTestHeaderString({ payload, secret: titok });
  return kuld('/stripe/webhook', { nyers: payload, fejlec: { 'Stripe-Signature': header } });
}

test('webhook: titok nélkül 503, hamis vagy hiányzó aláírásra 400', async () => {
  alapTarolo();
  const regi = { titok: process.env.STRIPE_WEBHOOK_SECRET, warn: console.warn };
  console.warn = () => {};
  try {
    delete process.env.STRIPE_WEBHOOK_SECRET;
    assert.strictEqual((await webhook('checkout.session.completed', {})).status, 503);
    process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_TITOK;
    // API kulcs nélkül is ellenőrizhető az aláírás
    stripeBeallitva = false;
    assert.strictEqual((await webhook('payment_intent.created', {})).status, 200);
    assert.strictEqual((await webhook('checkout.session.completed', {}, { titok: 'whsec_hamis' })).status, 400);
    assert.strictEqual((await kuld('/stripe/webhook', { nyers: '{"type":"checkout.session.completed"}' })).status, 400);
  } finally {
    console.warn = regi.warn;
    if (regi.titok === undefined) delete process.env.STRIPE_WEBHOOK_SECRET;
    else process.env.STRIPE_WEBHOOK_SECRET = regi.titok;
  }
});

test('webhook: sikeres fizetés egyszer jelöl és számláz, a visszatérő oldal és az újraküldés már nem', async () => {
  alapTarolo();
  process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_TITOK;
  const { orderId, sessionId } = await kartyasRendeles(belaToken);
  const session = { id: sessionId, payment_status: 'paid', metadata: { order_id: String(orderId) } };
  const regi = console.log;
  console.log = () => {};
  try {
    assert.strictEqual((await webhook('checkout.session.completed', session)).status, 200);
    assert.strictEqual((await webhook('checkout.session.completed', session)).status, 200);
    lekertMunkamenet = session;
    assert.strictEqual((await kuld(`/orders/${orderId}/confirm-payment`, { body: { sessionId } })).status, 200);
    // Fizetés utáni lejárat-esemény nem törli a rendelést
    assert.strictEqual((await webhook('checkout.session.expired', session)).status, 200);
  } finally {
    console.log = regi;
  }
  assert.strictEqual(rendeles(orderId).fizetes_statusz, 'kifizetve');
  assert.strictEqual(rendeles(orderId).statusz, 'Feldolgozás alatt');
  assert.deepStrictEqual(szamlak, [orderId]);
  assert.strictEqual(tarolo.cart.length, 0);
});

test('webhook: lejárt fizetésnél a rendelés törlődik és a készlet visszakerül, idegen munkamenet nem számít', async () => {
  alapTarolo();
  process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_TITOK;
  const { orderId, sessionId } = await kartyasRendeles();
  assert.strictEqual(keszlet(2), 3);
  const regi = console.log;
  console.log = () => {};
  try {
    const idegen = { id: 'cs_idegen', payment_status: 'paid', metadata: { order_id: String(orderId) } };
    await webhook('checkout.session.completed', idegen);
    assert.strictEqual(rendeles(orderId).fizetes_statusz, 'fizetesre_var');

    const lejart = { id: sessionId, payment_status: 'unpaid', metadata: { order_id: String(orderId) } };
    assert.strictEqual((await webhook('checkout.session.expired', lejart)).status, 200);
    assert.strictEqual((await webhook('checkout.session.expired', lejart)).status, 200);
  } finally {
    console.log = regi;
  }
  assert.strictEqual(rendeles(orderId).statusz, 'Törölve');
  assert.strictEqual(keszlet(2), 5, 'a készlet egyszer kerül vissza');
});

test('admin státuszváltás: jogosultság, törlés és visszaállítás készlettel', async () => {
  alapTarolo();
  const { data } = await rendel({ items: [{ termek_id: 2, darabszam: 4 }] });
  const statusz = (body, token, id = data.orderId) => kuld(`/orders/${id}/status`, { method: 'PUT', body, token });
  assert.strictEqual((await statusz({ statusz: 'Törölve' })).status, 401);
  assert.strictEqual((await statusz({ statusz: 'Törölve' }, belaToken)).status, 403);
  assert.strictEqual((await statusz({}, adminToken)).status, 400);
  assert.strictEqual((await statusz({ statusz: 'Elveszett' }, adminToken)).status, 400);
  assert.strictEqual((await statusz({ statusz: 'Törölve' }, adminToken, 'x')).status, 404);
  assert.strictEqual((await statusz({ statusz: 'Törölve' }, adminToken, 424242)).status, 404);

  assert.strictEqual((await statusz({ statusz: 'Törölve' }, adminToken)).status, 200);
  assert.strictEqual(keszlet(2), 5);
  await rendel({ items: [{ termek_id: 2, darabszam: 2 }] });
  const visszaallitas = await statusz({ statusz: 'Pending' }, adminToken);
  assert.strictEqual(visszaallitas.status, 409);
  assert.strictEqual(keszlet(2), 3);
  assert.strictEqual(rendeles(data.orderId).statusz, 'Törölve');

  const lista = await kuld('/orders', { method: 'GET', token: adminToken });
  assert.strictEqual(lista.status, 200);
  assert.strictEqual(lista.data.length, 3);
  const sajat = await kuld('/orders/my-orders', { method: 'GET', token: belaToken });
  assert.deepStrictEqual(sajat.data, []);
});
