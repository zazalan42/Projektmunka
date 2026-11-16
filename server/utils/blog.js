// Blog segédfüggvények (slug, bejegyzés ellenőrzés, képfeltöltés ellenőrzés)

// Cím alapján URL-barát azonosító: pl. "Hogyan főzzünk manaitalt?" -> "hogyan-fozzunk-manaitalt"
function makeSlug(cim) {
  let slug = String(cim || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  slug = slug.slice(0, 80).replace(/-+$/g, '');

  if (slug === '') return 'bejegyzes';
  return slug;
}

// Rövid kivonat automatikus generálása a Markdown szövegből, ha a szerző üresen hagyta
// (a mentéskor hívjuk, lásd db/blog.js)
function generateExcerpt(tartalom, maxLen = 165) {
  const plain = String(tartalom || '')
    .replace(/^#+\s+/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[>*_`~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= maxLen) return plain;
  return plain.slice(0, maxLen).replace(/\s+\S*$/, '') + '…';
}

// A blog bejegyzés törzsének ellenőrzése. Hiba esetén magyar üzenetet ad vissza.
function validateBlogPost(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Hibás kérés.' };
  }

  const cim = typeof body.cim === 'string' ? body.cim.trim() : '';
  const kivonat = typeof body.kivonat === 'string' ? body.kivonat.trim() : '';
  const tartalom = typeof body.tartalom === 'string' ? body.tartalom.trim() : '';
  // Alapból piszkozat, így véletlenül semmi nem kerül nyilvánosságra
  const statusz = body.statusz === undefined || body.statusz === null ? 'piszkozat' : body.statusz;
  const boritokep = typeof body.boritokep_url === 'string' ? body.boritokep_url.trim() : '';
  const rawDate = typeof body.kozzetetel_ideje === 'string' ? body.kozzetetel_ideje.trim() : '';

  if (cim.length < 1 || cim.length > 150) {
    return { ok: false, error: 'A cím 1 és 150 karakter közötti legyen.' };
  }
  if (kivonat.length > 300) {
    return { ok: false, error: 'A kivonat legfeljebb 300 karakter lehet.' };
  }
  if (tartalom.length < 1 || tartalom.length > 100000) {
    return { ok: false, error: 'A tartalom 1 és 100000 karakter közötti legyen.' };
  }
  if (statusz !== 'piszkozat' && statusz !== 'kozzetett') {
    return { ok: false, error: 'Ismeretlen státusz.' };
  }
  if (boritokep.length > 500) {
    return { ok: false, error: 'A borítókép címe legfeljebb 500 karakter lehet.' };
  }
  // Csak saját feltöltés vagy https cím engedett (pl. javascript: és a titkosítatlan http: nem)
  if (boritokep !== '' && !boritokep.startsWith('/uploads/') && !boritokep.startsWith('https://')) {
    return { ok: false, error: 'A borítókép csak feltöltött kép vagy https:// cím lehet.' };
  }

  let kozzetetelIdeje = null;
  if (rawDate) {
    const parsed = new Date(rawDate);
    if (!Number.isNaN(parsed.getTime())) {
      kozzetetelIdeje = parsed.toISOString();
    }
  }

  return {
    ok: true,
    data: {
      cim,
      kivonat,
      tartalom,
      boritokep_url: boritokep === '' ? null : boritokep,
      statusz,
      kozzetetel_ideje: kozzetetelIdeje,
    },
  };
}

// Igaz, ha a feltöltött fájl engedélyezett kép
function isAllowedImage(mimetype, originalname) {
  const engedettTipusok = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  const engedettKiterjesztesek = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];

  const nev = String(originalname || '').toLowerCase();
  const pontIndex = nev.lastIndexOf('.');
  const kiterjesztes = pontIndex === -1 ? '' : nev.slice(pontIndex);

  return (
    engedettTipusok.includes(String(mimetype || '').toLowerCase()) &&
    engedettKiterjesztesek.includes(kiterjesztes)
  );
}

// A fájl tényleges tartalmából (az első bájtjaiból) megmondja a kép típusát.
function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 3) return null;

  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return 'png';
  }

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }

  const gifFejlec = buffer.toString('latin1', 0, 6);
  if (gifFejlec === 'GIF87a' || gifFejlec === 'GIF89a') {
    return 'gif';
  }

  if (
    buffer.length >= 12 &&
    buffer.toString('latin1', 0, 4) === 'RIFF' &&
    buffer.toString('latin1', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }

  return null;
}

module.exports = { makeSlug, generateExcerpt, validateBlogPost, isAllowedImage, detectImageType };
