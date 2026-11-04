// Blog segédfüggvények tesztjei
const test = require('node:test');
const assert = require('node:assert');
const { makeSlug, validateBlogPost, isAllowedImage } = require('./blog');

// Egy helyes törzs, amit az egyes tesztek módosítanak
function helyesTorzs(felulir) {
  return Object.assign({
    cim: '  Hogyan főzzünk manaitalt?  ',
    kivonat: 'Rövid leírás',
    tartalom: 'A bejegyzés szövege',
    boritokep_url: '',
    statusz: 'piszkozat'
  }, felulir);
}

test('a slug kisbetűs és ékezet nélküli', () => {
  assert.strictEqual(makeSlug('Hogyan főzzünk manaitalt?'), 'hogyan-fozzunk-manaitalt');
  assert.strictEqual(makeSlug('Árvíztűrő tükörfúrógép'), 'arvizturo-tukorfurogep');
});

test('csak speciális karakterekből üres helyett "bejegyzes" lesz', () => {
  assert.strictEqual(makeSlug('!!!'), 'bejegyzes');
});

test('a slug legfeljebb 80 karakter', () => {
  assert.ok(makeSlug('a'.repeat(200)).length <= 80);
});

test('a helyes törzs elfogadott és a cím le van vágva', () => {
  const eredmeny = validateBlogPost(helyesTorzs());
  assert.strictEqual(eredmeny.ok, true);
  assert.strictEqual(eredmeny.data.cim, 'Hogyan főzzünk manaitalt?');
});

test('üres cím elutasított', () => {
  assert.strictEqual(validateBlogPost(helyesTorzs({ cim: '   ' })).ok, false);
});

test('üres tartalom elutasított', () => {
  assert.strictEqual(validateBlogPost(helyesTorzs({ tartalom: '' })).ok, false);
});

test('túl hosszú tartalom elutasított', () => {
  assert.strictEqual(validateBlogPost(helyesTorzs({ tartalom: 'a'.repeat(100001) })).ok, false);
});

test('ismeretlen státusz elutasított', () => {
  assert.strictEqual(validateBlogPost(helyesTorzs({ statusz: 'torolt' })).ok, false);
});

test('a javascript: borítókép elutasított', () => {
  assert.strictEqual(validateBlogPost(helyesTorzs({ boritokep_url: 'javascript:alert(1)' })).ok, false);
});

test('a http:// borítókép elutasított', () => {
  assert.strictEqual(validateBlogPost(helyesTorzs({ boritokep_url: 'http://x.hu/a.png' })).ok, false);
});

test('az /uploads/ és a https:// borítókép elfogadott', () => {
  assert.strictEqual(validateBlogPost(helyesTorzs({ boritokep_url: '/uploads/a.png' })).ok, true);
  assert.strictEqual(validateBlogPost(helyesTorzs({ boritokep_url: 'https://x.hu/a.png' })).ok, true);
});

test('az alapértékek: üres kivonat, piszkozat státusz, nincs borítókép', () => {
  const eredmeny = validateBlogPost({ cim: 'Cím', tartalom: 'Szöveg' });
  assert.strictEqual(eredmeny.ok, true);
  assert.strictEqual(eredmeny.data.kivonat, '');
  assert.strictEqual(eredmeny.data.statusz, 'piszkozat');
});

test('csak megfelelő MIME típus és kiterjesztés együtt elfogadott kép', () => {
  assert.strictEqual(isAllowedImage('image/png', 'a.PNG'), true);
  assert.strictEqual(isAllowedImage('image/svg+xml', 'a.svg'), false);
  assert.strictEqual(isAllowedImage('image/png', 'a.svg'), false);
  assert.strictEqual(isAllowedImage('text/html', 'a.png'), false);
  assert.strictEqual(isAllowedImage('image/png', 'a'), false);
});
