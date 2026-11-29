// Blog segédfüggvények tesztjei
const test = require('node:test');
const assert = require('node:assert');
const { makeSlug, generateExcerpt, validateBlogPost, isAllowedImage, detectImageType } = require('./blog');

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

test('a slug elején és végén nem marad kötőjel', () => {
  assert.strictEqual(makeSlug('  --Mana!--  '), 'mana');
  assert.strictEqual(makeSlug('?Mana?'), 'mana');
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

test('a kivonat a Markdown jelölések nélkül készül, és hosszú szövegnél le van vágva', () => {
  assert.strictEqual(generateExcerpt('# Cím\n\nEz **fontos** [link](https://x.hu).'), 'Cím Ez fontos link.');
  const hosszu = generateExcerpt('szó '.repeat(100));
  assert.ok(hosszu.length <= 166);
  assert.ok(hosszu.endsWith('…'));
});

test('csak megfelelő MIME típus és kiterjesztés együtt elfogadott kép', () => {
  assert.strictEqual(isAllowedImage('image/png', 'a.PNG'), true);
  assert.strictEqual(isAllowedImage('image/svg+xml', 'a.svg'), false);
  assert.strictEqual(isAllowedImage('image/png', 'a.svg'), false);
  assert.strictEqual(isAllowedImage('text/html', 'a.png'), false);
  assert.strictEqual(isAllowedImage('image/png', 'a'), false);
});

// ---------- detectImageType: a fájl tényleges tartalma alapján ismeri fel a képtípust ----------

test('a PNG fejléc png-ként ismerhető fel', () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
  assert.strictEqual(detectImageType(png), 'png');
});

test('a JPEG fejléc jpg-ként ismerhető fel', () => {
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
  assert.strictEqual(detectImageType(jpg), 'jpg');
});

test('a GIF87a és GIF89a fejléc gif-ként ismerhető fel', () => {
  assert.strictEqual(detectImageType(Buffer.from('GIF87a......')), 'gif');
  assert.strictEqual(detectImageType(Buffer.from('GIF89a......')), 'gif');
});

test('a RIFF....WEBP fejléc webp-ként ismerhető fel', () => {
  const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0x24, 0x00, 0x00, 0x00]), Buffer.from('WEBPVP8 ')]);
  assert.strictEqual(detectImageType(webp), 'webp');
});

test('a RIFF, de nem WEBP fájl (pl. WAV) nem kép', () => {
  const wav = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0x24, 0x00, 0x00, 0x00]), Buffer.from('WAVEfmt ')]);
  assert.strictEqual(detectImageType(wav), null);
});

test('sima szöveg, HTML és SVG nem kép', () => {
  assert.strictEqual(detectImageType(Buffer.from('hello')), null);
  assert.strictEqual(detectImageType(Buffer.from('<html><script>alert(1)</script></html>')), null);
  assert.strictEqual(detectImageType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')), null);
  assert.strictEqual(detectImageType(Buffer.from('<?xml version="1.0"?><svg></svg>')), null);
});

test('üres vagy túl rövid tartalom nem kép', () => {
  assert.strictEqual(detectImageType(Buffer.alloc(0)), null);
  assert.strictEqual(detectImageType(Buffer.from([0x89, 0x50])), null);
  assert.strictEqual(detectImageType(undefined), null);
});

test('a PNG fejléc png marad, akkor is ha a fájl neve .gif', () => {
  // a függvény csak a tartalmat nézi, a nevet nem is kapja meg
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
  assert.strictEqual(detectImageType(png), 'png');
});

test('nem szöveges mezők üresnek számítanak, a null státusz piszkozat, a hibás dátum figyelmen kívül marad', () => {
  const eredmeny = validateBlogPost(helyesTorzs({ kivonat: 5, boritokep_url: {}, statusz: null, kozzetetel_ideje: 'tegnap' }));
  assert.strictEqual(eredmeny.ok, true);
  assert.strictEqual(eredmeny.data.kivonat, '');
  assert.strictEqual(eredmeny.data.boritokep_url, null);
  assert.strictEqual(eredmeny.data.statusz, 'piszkozat');
  assert.strictEqual(eredmeny.data.kozzetetel_ideje, null);
  assert.strictEqual(validateBlogPost(helyesTorzs({ cim: ['Cím'] })).ok, false);
  assert.strictEqual(validateBlogPost(helyesTorzs({ statusz: 1 })).ok, false);
  assert.strictEqual(validateBlogPost([]).ok, false);
});

test('a levágott slug végén sem marad kötőjel', () => {
  assert.strictEqual(makeSlug('a'.repeat(79) + ' bcd'), 'a'.repeat(79));
});
