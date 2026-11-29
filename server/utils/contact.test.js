// Kapcsolati űrlap segédfüggvényeinek tesztjei
const test = require('node:test');
const assert = require('node:assert');
const { validateContactMessage, buildContactMail, MAX_UZENET } = require('./contact');

const jo = { nev: 'Elf Lilla', email: 'lilla@pelda.hu', uzenet: 'Mikor jön a manaital?' };

test('helyes űrlap elfogadva, a szóközök levágva', () => {
  const { adat, hiba } = validateContactMessage({ ...jo, nev: '  Elf Lilla  ' });
  assert.strictEqual(hiba, undefined);
  assert.deepStrictEqual(adat, jo);
});

test('hiányzó név, rossz email, rövid üzenet elutasítva', () => {
  assert.ok(validateContactMessage({ ...jo, nev: '' }).hiba);
  assert.ok(validateContactMessage({ ...jo, email: 'nem-email' }).hiba);
  assert.ok(validateContactMessage({ ...jo, uzenet: 'szia' }).hiba);
  assert.ok(validateContactMessage(null).hiba);
});

test('túl hosszú üzenet elutasítva', () => {
  assert.ok(validateContactMessage({ ...jo, uzenet: 'a'.repeat(MAX_UZENET + 1) }).hiba);
});

test('nem szöveg mezők elutasítva', () => {
  assert.ok(validateContactMessage({ ...jo, email: ['lilla@pelda.hu'] }).hiba);
});

test('sortörés a névben szóközzé alakul', () => {
  const { adat } = validateContactMessage({ ...jo, nev: 'Elf\r\nBcc: x@y.hu' });
  assert.strictEqual(adat.nev, 'Elf Bcc: x@y.hu');
});

test('a levél válaszcíme a vásárló, a feladó a saját fiók', () => {
  const level = buildContactMail(jo, { from: 'bolt@pelda.hu', to: 'bolt@pelda.hu' });
  assert.strictEqual(level.from.address, 'bolt@pelda.hu');
  assert.strictEqual(level.to, 'bolt@pelda.hu');
  assert.deepStrictEqual(level.replyTo, { name: 'Elf Lilla', address: 'lilla@pelda.hu' });
  assert.match(level.subject, /Elf Lilla/);
  assert.match(level.text, /Mikor jön a manaital\?/);
});
