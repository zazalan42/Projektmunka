// Blog adatbázis modul tesztjei: a helyi tároló ág a memóriában, a MySQL ág hamis pool-lal
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

let mod = 'helyi';
let valasz = () => [[]];
const naplo = [];
const beir = (modulUt, exports) => {
  const kulcs = require.resolve(modulUt);
  require.cache[kulcs] = { id: kulcs, filename: kulcs, loaded: true, exports };
};
beir(path.join(__dirname, '..', 'db.js'), {
  query: async (sql, params) => {
    if (mod === 'helyi') throw Object.assign(new Error('nincs MySQL'), { code: 'ECONNREFUSED' });
    naplo.push({ sql, params });
    return valasz(sql, params);
  },
  isDbDown: (err) => Boolean(err && err.code === 'ECONNREFUSED'),
});
let tarolo;
beir(path.join(__dirname, 'seed-products.js'), {
  readLocalStore: () => structuredClone(tarolo),
  writeLocalStore: (s) => {
    tarolo = structuredClone(s);
  },
});

const blog = require('./blog');
const mintaBejegyzesek = require('./blog-seed-posts');

const uj = (felulir) => ({ cim: 'Manafőzet', kivonat: '', tartalom: '# Cím\n\nA **főzés** menete.', boritokep_url: null, statusz: 'kozzetett', kozzetetel_ideje: null, ...felulir });

test('helyi tároló: üres tárolónál a mintabejegyzések töltődnek be', async () => {
  tarolo = { products: [] };
  mod = 'helyi';
  const lista = await blog.listPublished();
  assert.strictEqual(lista.length, mintaBejegyzesek.length);
  assert.ok(lista.every((b) => b.slug && b.kozzetetel_ideje));
});

test('helyi tároló: azonos címnél egyedi slug, üres kivonatnál a szövegből készül, a piszkozat rejtett', async () => {
  // Egy régi bejegyzés, hogy ne a mintabejegyzések töltődjenek be
  tarolo = { products: [], blogs: [{ id: 1, cim: 'Régi', slug: 'regi', kivonat: '', statusz: 'piszkozat' }] };
  const elso = await blog.createPost(uj(), 1);
  const masodik = await blog.createPost(uj({ statusz: 'piszkozat' }), 1);
  const a = await blog.getById(elso);
  const b = await blog.getById(masodik);
  assert.strictEqual(a.slug, 'manafozet');
  assert.strictEqual(b.slug, 'manafozet-2');
  assert.strictEqual(a.kivonat, 'Cím A főzés menete.');
  assert.ok(a.kozzetetel_ideje);
  assert.strictEqual(b.kozzetetel_ideje, null);

  assert.ok(await blog.getPublishedBySlug('manafozet'));
  assert.ok(!(await blog.getPublishedBySlug('manafozet-2')));
  assert.deepStrictEqual((await blog.searchPublished('MANA')).map((x) => x.slug), ['manafozet']);

  // Közzétételkor kap dátumot, a slug nem változik
  await blog.updatePost(masodik, uj({ cim: 'Új cím', statusz: 'kozzetett' }));
  const frissitett = await blog.getById(masodik);
  assert.strictEqual(frissitett.slug, 'manafozet-2');
  assert.strictEqual(frissitett.cim, 'Új cím');
  assert.ok(frissitett.kozzetetel_ideje);

  assert.strictEqual(await blog.deletePost(masodik), true);
  assert.strictEqual(await blog.deletePost(masodik), false);
});

test('MySQL: a slug ütközés vizsgálata kivétel nélkül 0 azonosítóval, módosításnál a saját azonosítóval', async () => {
  mod = 'mysql';
  naplo.length = 0;
  const foglalt = new Set(['manafozet', 'manafozet-2']);
  valasz = (sql, params) => [foglalt.has(params[0]) ? [{ id: 5 }] : []];
  assert.strictEqual(await blog.createUniqueSlug('Manafőzet'), 'manafozet-3');
  assert.deepStrictEqual(naplo.map((n) => n.params), [['manafozet', 0], ['manafozet-2', 0], ['manafozet-3', 0]]);

  naplo.length = 0;
  valasz = (sql, params) => [params[1] === 5 ? [] : [{ id: 5 }]];
  assert.strictEqual(await blog.createUniqueSlug('Manafőzet', 5), 'manafozet');
  assert.deepStrictEqual(naplo[0].params, ['manafozet', 5]);
});
