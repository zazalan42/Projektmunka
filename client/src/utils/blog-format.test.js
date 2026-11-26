import test from 'node:test';
import assert from 'node:assert';
import {
  uploadUrl,
  biztonsagosHref,
  kulsoHref,
  formatDatum,
  isoToDatum,
  maiDatum,
  datumToIso,
} from './blog-format.js';

test('uploadUrl: a feltöltött kép elé a szerver címe kerül, az /api nélkül', () => {
  assert.strictEqual(uploadUrl('/uploads/a.png'), 'http://localhost:5000/uploads/a.png');
});

test('uploadUrl: más címet és hiányzó értéket változatlanul hagy', () => {
  assert.strictEqual(uploadUrl('https://images.unsplash.com/x'), 'https://images.unsplash.com/x');
  assert.strictEqual(uploadUrl('/kepek/a.png'), '/kepek/a.png');
  assert.strictEqual(uploadUrl(''), '');
  assert.strictEqual(uploadUrl(undefined), undefined);
  assert.strictEqual(uploadUrl(null), null);
});

test('biztonsagosHref: az engedett hivatkozásokat átengedi', () => {
  for (const href of ['http://a.hu', 'https://a.hu', 'mailto:a@b.hu', '/blog', '#resz', 'HTTPS://A.HU', '  https://a.hu']) {
    assert.strictEqual(biztonsagosHref(href), href, href);
  }
});

test('biztonsagosHref: a veszélyes vagy ismeretlen hivatkozásokat kiszűri', () => {
  for (const href of ['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,x', 'vbscript:x', 'ftp://a.hu', 'blog', '', undefined, null]) {
    assert.strictEqual(biztonsagosHref(href), '', String(href));
  }
});

test('kulsoHref: http/https címek kis-nagybetűtől és szóköztől függetlenül külsők', () => {
  assert.strictEqual(kulsoHref('https://a.hu'), true);
  assert.strictEqual(kulsoHref('http://a.hu'), true);
  assert.strictEqual(kulsoHref('HTTPS://A.HU'), true);
  assert.strictEqual(kulsoHref('  https://a.hu'), true);
  assert.strictEqual(kulsoHref('/blog'), false);
  assert.strictEqual(kulsoHref('#resz'), false);
  assert.strictEqual(kulsoHref('mailto:a@b.hu'), false);
});

test('formatDatum: a nyelvnek megfelelő formátum, rövid és hosszú hónapnévvel', () => {
  // Helyi délben: így bármely időzónában ugyanaz a nap
  const iso = new Date(2026, 10, 14, 12).toISOString();
  assert.strictEqual(formatDatum(iso, 'en'), 'Nov 14, 2026');
  assert.strictEqual(formatDatum(iso, 'en', 'long'), 'November 14, 2026');
  assert.match(formatDatum(iso, 'hu'), /^2026\. nov\.? 14\.$/);
  assert.strictEqual(formatDatum(iso, 'hu', 'long'), '2026. november 14.');
});

test('formatDatum: hiányzó vagy hibás dátumnál üres szöveg ("Invalid Date" helyett)', () => {
  assert.strictEqual(formatDatum(null, 'hu'), '');
  assert.strictEqual(formatDatum('', 'en'), '');
  assert.strictEqual(formatDatum('nem-datum', 'hu'), '');
});

test('isoToDatum: helyi idő szerinti nap (éjfél után is a mai nap, nem az UTC szerinti tegnap)', () => {
  const ejfelUtan = new Date(2026, 10, 27, 0, 30);
  assert.strictEqual(isoToDatum(ejfelUtan.toISOString()), '2026-11-27');
  assert.strictEqual(isoToDatum(ejfelUtan), '2026-11-27');
  const estenKesoen = new Date(2026, 10, 27, 23, 59);
  assert.strictEqual(isoToDatum(estenKesoen.toISOString()), '2026-11-27');
});

test('isoToDatum: egyjegyű hónap és nap nullával kiegészítve, hibás értéknél üres', () => {
  assert.strictEqual(isoToDatum(new Date(2026, 0, 5, 12)), '2026-01-05');
  assert.strictEqual(isoToDatum(''), '');
  assert.strictEqual(isoToDatum(null), '');
  assert.strictEqual(isoToDatum('hibas'), '');
});

test('maiDatum: a mai helyi nap ÉÉÉÉ-HH-NN alakban', () => {
  assert.strictEqual(maiDatum(), isoToDatum(new Date()));
  assert.match(maiDatum(), /^\d{4}-\d{2}-\d{2}$/);
});

test('datumToIso: változatlan dátumnál megtartja az eredeti időpontot (az óra nem nullázódik)', () => {
  const eredeti = new Date(2026, 10, 14, 15, 30).toISOString();
  assert.strictEqual(datumToIso('2026-11-14', eredeti), eredeti);
});

test('datumToIso: új dátumnál a választott nap helyi éjfele, ami visszaolvasva ugyanaz a nap', () => {
  const eredeti = new Date(2026, 10, 14, 15, 30).toISOString();
  const uj = datumToIso('2026-11-20', eredeti);
  const d = new Date(uj);
  assert.deepStrictEqual([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()], [2026, 10, 20, 0, 0]);
  assert.strictEqual(isoToDatum(uj), '2026-11-20');
  // eredeti időpont nélkül (új bejegyzés vagy piszkozat) is
  assert.strictEqual(isoToDatum(datumToIso('2026-01-01', null)), '2026-01-01');
});

test('datumToIso: üres vagy hibás dátumnál a mostani időpont', () => {
  const elotte = Date.now();
  for (const datum of ['', undefined, 'hibas']) {
    const ido = new Date(datumToIso(datum)).getTime();
    assert.ok(ido >= elotte && ido <= Date.now() + 1000, String(datum));
  }
});
