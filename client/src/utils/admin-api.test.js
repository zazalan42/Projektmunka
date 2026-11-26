import test from 'node:test';
import assert from 'node:assert';
import { apiKeres, API_BASE_URL } from './admin-api.js';

// Hamis fetch: rögzíti a hívást, és a megadott választ adja vissza
function hamisFetch(valasz) {
  const hivasok = [];
  globalThis.fetch = async (url, opciok) => {
    hivasok.push({ url, opciok });
    if (valasz instanceof Error) throw valasz;
    return valasz;
  };
  return hivasok;
}

function jsonValasz(status, adat) {
  return { ok: status >= 200 && status < 300, status, json: async () => adat };
}

function nemJsonValasz(status) {
  return { ok: status >= 200 && status < 300, status, json: async () => { throw new SyntaxError('Unexpected token <'); } };
}

test('apiKeres: node alatt (import.meta.env nélkül) az alapértelmezett API címet használja', () => {
  assert.strictEqual(API_BASE_URL, 'http://localhost:5000/api');
});

test('apiKeres: token és JSON törzs esetén a fejlécek és a törzs is beállnak', async () => {
  const hivasok = hamisFetch(jsonValasz(200, { ok: 1 }));
  const adat = await apiKeres('/admin/blog', { method: 'POST', token: 'abc', json: { cim: 'Á' }, hiba: 'x' });

  assert.deepStrictEqual(adat, { ok: 1 });
  assert.strictEqual(hivasok[0].url, 'http://localhost:5000/api/admin/blog');
  assert.strictEqual(hivasok[0].opciok.method, 'POST');
  assert.deepStrictEqual(hivasok[0].opciok.headers, {
    'Content-Type': 'application/json',
    Authorization: 'Bearer abc',
  });
  assert.strictEqual(hivasok[0].opciok.body, '{"cim":"Á"}');
});

test('apiKeres: token nélkül nincs Authorization fejléc, json nélkül nincs Content-Type', async () => {
  const hivasok = hamisFetch(jsonValasz(200, []));
  await apiKeres('/blog');
  assert.deepStrictEqual(hivasok[0].opciok.headers, {});
  assert.strictEqual(hivasok[0].opciok.body, undefined);
});

test('apiKeres: FormData törzset (képfeltöltés) változatlanul továbbad, Content-Type nélkül', async () => {
  const hivasok = hamisFetch(jsonValasz(200, { url: '/uploads/a.png' }));
  const torzs = new FormData();
  await apiKeres('/admin/blog/upload', { method: 'POST', token: 't', body: torzs });
  assert.strictEqual(hivasok[0].opciok.body, torzs);
  assert.deepStrictEqual(hivasok[0].opciok.headers, { Authorization: 'Bearer t' });
});

test('apiKeres: hibánál a szerver üzenetével dob', async () => {
  hamisFetch(jsonValasz(400, { error: 'A cím 1 és 150 karakter közötti legyen.' }));
  await assert.rejects(apiKeres('/admin/blog', { hiba: 'tartalék' }), {
    message: 'A cím 1 és 150 karakter közötti legyen.',
  });
});

test('apiKeres: nem JSON hibaválasznál (pl. proxy HTML oldal) a tartalék üzenettel dob', async () => {
  hamisFetch(nemJsonValasz(502));
  await assert.rejects(apiKeres('/admin/orders', { hiba: 'Nem sikerült lekérni a rendeléseket.' }), {
    message: 'Nem sikerült lekérni a rendeléseket.',
  });
});

test('apiKeres: nem JSON sikeres válasznál üres objektumot ad (nem dob SyntaxError-t)', async () => {
  hamisFetch(nemJsonValasz(200));
  assert.deepStrictEqual(await apiKeres('/blog'), {});
});

test('apiKeres: "null" JSON hibaválasznál sem omlik össze', async () => {
  hamisFetch(jsonValasz(500, null));
  await assert.rejects(apiKeres('/x', { hiba: 'tartalék' }), { message: 'tartalék' });
});

test('apiKeres: 401-nél kijelentkeztet, 403-nál nem', async () => {
  let kijelentkezes = 0;
  const logout = () => { kijelentkezes += 1; };

  hamisFetch(jsonValasz(401, { error: 'Érvénytelen vagy lejárt token' }));
  await assert.rejects(apiKeres('/admin/blog', { token: 'regi', logout, hiba: 'x' }), {
    message: 'Érvénytelen vagy lejárt token',
  });
  assert.strictEqual(kijelentkezes, 1);

  hamisFetch(jsonValasz(403, { error: 'Hozzáférés megtagadva!' }));
  await assert.rejects(apiKeres('/admin/blog', { token: 'nem-admin', logout, hiba: 'x' }));
  assert.strictEqual(kijelentkezes, 1);
});

test('apiKeres: 401 logout függvény nélkül is csak dob', async () => {
  hamisFetch(jsonValasz(401, {}));
  await assert.rejects(apiKeres('/admin/blog', { hiba: 'Bejelentkezés szükséges' }), {
    message: 'Bejelentkezés szükséges',
  });
});

test('apiKeres: hálózati hibát továbbdobja', async () => {
  hamisFetch(new TypeError('Failed to fetch'));
  await assert.rejects(apiKeres('/blog'), TypeError);
});
