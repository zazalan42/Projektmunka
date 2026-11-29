// Kapcsolati űrlap végpont tesztjei alkalmi porton, hamis levelezővel (valódi levél nem megy ki)
const test = require('node:test');
const assert = require('node:assert');
const express = require('express');

// A route betöltéskor veszi át a függvényeket, ezért előtte cseréljük őket
const mailer = require('../utils/mailer');
const elkuldott = [];
let beallitva = true;
let kuldesHiba = null;
mailer.getTransporter = () => {
  if (!beallitva) throw new Error('Hiányzó SMTP beállítás');
  return {
    sendMail: async (level) => {
      // Lassú SMTP: a párhuzamos kérések egyszerre várakoznak
      await new Promise((r) => setTimeout(r, 30));
      if (kuldesHiba) throw kuldesHiba;
      elkuldott.push(level);
    },
  };
};
mailer.getSender = () => 'bolt@pelda.hu';

const app = express();
app.use(express.json());
app.use('/api/contact', require('./contact'));

let alap;
let szerver;
test.before(async () => {
  szerver = app.listen(0);
  await new Promise((r) => szerver.once('listening', r));
  alap = `http://127.0.0.1:${szerver.address().port}/api/contact`;
});
test.after(() => szerver.close());

const kuld = async (body) => {
  const res = await fetch(alap, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return { status: res.status, data: await res.json(), retryAfter: res.headers.get('retry-after') };
};
const jo = { nev: 'Lilla', email: 'lilla@pelda.hu', uzenet: 'Szeretnék rendelni egy üst manafőzetet.' };

// A sorrend számít: a korlát a modul szintjén él, ezért a sikeres küldések a végére kerültek
test('hibás űrlap 400, beállítatlan levelező 503, és ezek nem számítanak a korlátba', async () => {
  assert.strictEqual((await kuld({ ...jo, email: 'rossz' })).status, 400);
  assert.strictEqual((await kuld({ ...jo, uzenet: 'rövid' })).status, 400);
  assert.strictEqual((await kuld([jo])).status, 400);
  beallitva = false;
  const regi = console.warn;
  console.warn = () => {};
  try {
    assert.strictEqual((await kuld(jo)).status, 503);
  } finally {
    console.warn = regi;
    beallitva = true;
  }
  assert.strictEqual(elkuldott.length, 0);
});

test('a levél a bolt címére megy, a válasz a vásárlónak, sortörés nélküli tárggyal', async () => {
  const { status } = await kuld({ ...jo, nev: 'Lilla\r\nBcc: x@pelda.hu' });
  assert.strictEqual(status, 201);
  assert.strictEqual(elkuldott[0].to, 'bolt@pelda.hu');
  assert.strictEqual(elkuldott[0].replyTo.address, 'lilla@pelda.hu');
  assert.ok(!/[\r\n]/.test(elkuldott[0].subject));
});

test('párhuzamos kérésekkel sem küldhető óránként 5-nél több üzenet', async () => {
  const valaszok = await Promise.all(Array.from({ length: 8 }, () => kuld(jo)));
  const sikeres = valaszok.filter((v) => v.status === 201).length;
  // Az előző tesztben már ment egy üzenet erről az IP-ről
  assert.strictEqual(sikeres, 4);
  assert.strictEqual(elkuldott.length, 5);
  const tiltott = valaszok.find((v) => v.status === 429);
  assert.ok(Number(tiltott.retryAfter) > 0);
});
