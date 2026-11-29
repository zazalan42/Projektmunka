// Számla email és email ellenőrzés tesztjei
const test = require('node:test');
const assert = require('node:assert');
const { buildInvoiceMail, sendOrderInvoice, escapeHtml } = require('./invoice');
const { canReceiveMail } = require('./mailer');

const rendeles = {
  id: 1008,
  vasarlo_nev: 'Elf Lilla',
  vasarlo_email: 'lilla@pelda.hu',
  szallitasi_cim: 'Ezüsterdő, Tölgy utca 3.',
  szamlazasi_cim: '',
  fizetesi_mod: 'bankkartya',
  letrehozva: '2026-11-26T15:00:00Z',
};
const tetelek = [
  { nev: 'Kisebb Gyógyító Főzet', darabszam: 2, egysegar: 15 },
  { nev: 'Manaital', darabszam: 1, egysegar: 30 },
];

test('a számla a vásárló címére megy, a tételekkel és a végösszeggel', () => {
  const level = buildInvoiceMail(rendeles, tetelek, { from: 'bolt@pelda.hu' });
  assert.deepStrictEqual(level.to, { name: 'Elf Lilla', address: 'lilla@pelda.hu' });
  assert.strictEqual(level.from.address, 'bolt@pelda.hu');
  assert.match(level.subject, /#1008/);
  assert.match(level.text, /Kisebb Gyógyító Főzet {2}2 db/);
  // 2 x 15 + 30 = 60 ezüst = 6 arany = 600 Ft
  assert.match(level.text, /Végösszeg: 6 arany \(600 Ft\)/);
  assert.match(level.text, /Bankkártya \(kifizetve\)/);
  // Üres számlázási címnél a szállítási cím szerepel
  assert.match(level.text, /Számlázási cím: Ezüsterdő, Tölgy utca 3\./);
});

test('utánvétes számlán a fizetés átvételkor esedékes', () => {
  const level = buildInvoiceMail({ ...rendeles, fizetesi_mod: 'utanvet' }, tetelek, { from: 'bolt@pelda.hu' });
  assert.match(level.text, /Utánvét \(fizetendő átvételkor\)/);
});

test('a vásárló által megadott szöveg nem kerül nyersen a HTML-be', () => {
  const level = buildInvoiceMail(
    { ...rendeles, vasarlo_nev: '<script>x</script>' },
    [{ nev: '<img src=x>', darabszam: 1, egysegar: 20 }],
    { from: 'bolt@pelda.hu' }
  );
  assert.ok(!level.html.includes('<script>'));
  assert.ok(!level.html.includes('<img'));
  assert.strictEqual(escapeHtml('a&b"c\''), 'a&amp;b&quot;c&#39;');
});

// Hamis DNS: csak a pelda.hu fogad levelet (MX), a csak-a.hu-nak csak A rekordja van
const hamisDns = {
  resolveMx: async (d) => (d === 'pelda.hu' ? [{ exchange: 'mx.pelda.hu', priority: 10 }] : []),
  resolve4: async (d) => (d === 'csak-a.hu' ? ['1.2.3.4'] : []),
};

test('valódi domain: MX vagy A rekorddal elfogadva', async () => {
  assert.strictEqual(await canReceiveMail('lilla@pelda.hu', { resolver: hamisDns }), true);
  assert.strictEqual(await canReceiveMail('lilla@csak-a.hu', { resolver: hamisDns }), true);
});

test('nem létező domain vagy hibás formátum elutasítva', async () => {
  assert.strictEqual(await canReceiveMail('lilla@nincs-ilyen.hu', { resolver: hamisDns }), false);
  assert.strictEqual(await canReceiveMail('nem-email', { resolver: hamisDns }), false);
  assert.strictEqual(await canReceiveMail('', { resolver: hamisDns }), false);
});

test('lassú DNS: időtúllépés után elutasítva', async () => {
  const lassu = { resolveMx: () => new Promise(() => {}), resolve4: () => new Promise(() => {}) };
  assert.strictEqual(await canReceiveMail('lilla@pelda.hu', { resolver: lassu, timeoutMs: 20 }), false);
});

// sendOrderInvoice függőségei hamisítva, így se adatbázis, se levelező nem kell
function fuggosegek({ order = rendeles, fogad = true, kuldes = async () => {} } = {}) {
  const elkuldott = [];
  return {
    elkuldott,
    deps: {
      getOrderById: async () => order,
      getOrderItemsWithPrices: async () => tetelek,
      canReceiveMail: async () => fogad,
      getTransporter: () => ({
        sendMail: async (level) => {
          await kuldes();
          elkuldott.push(level);
        },
      }),
    },
  };
}

test('valódi email címre a számla elmegy', async () => {
  const { deps, elkuldott } = fuggosegek();
  assert.strictEqual(await sendOrderInvoice(1008, deps), true);
  assert.strictEqual(elkuldott.length, 1);
  assert.strictEqual(elkuldott[0].to.address, 'lilla@pelda.hu');
});

test('nem valódi vagy hiányzó email címnél nincs küldés', async () => {
  const hamis = fuggosegek({ fogad: false });
  assert.strictEqual(await sendOrderInvoice(1008, hamis.deps), false);
  assert.strictEqual(hamis.elkuldott.length, 0);

  const ures = fuggosegek({ order: { ...rendeles, vasarlo_email: '' } });
  assert.strictEqual(await sendOrderInvoice(1008, ures.deps), false);
  assert.strictEqual(ures.elkuldott.length, 0);
});

test('küldési hiba nem dob kivételt', async () => {
  const { deps } = fuggosegek({
    kuldes: async () => {
      throw new Error('SMTP hiba');
    },
  });
  assert.strictEqual(await sendOrderInvoice(1008, deps), false);
});

test('a számla feladója a MAIL_FROM (getSender) cím', async () => {
  const { deps, elkuldott } = fuggosegek();
  await sendOrderInvoice(1008, { ...deps, getSender: () => 'info@pelda.hu' });
  assert.strictEqual(elkuldott[0].from.address, 'info@pelda.hu');
});

test('getSender: MAIL_FROM elsőbbséget élvez az SMTP_USER előtt', () => {
  const { getSender } = require('./mailer');
  const regi = { MAIL_FROM: process.env.MAIL_FROM, SMTP_USER: process.env.SMTP_USER };
  process.env.SMTP_USER = 'login@smtp-brevo.com';
  delete process.env.MAIL_FROM;
  assert.strictEqual(getSender(), 'login@smtp-brevo.com');
  process.env.MAIL_FROM = 'info@pelda.hu';
  assert.strictEqual(getSender(), 'info@pelda.hu');
  for (const [k, v] of Object.entries(regi)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});
