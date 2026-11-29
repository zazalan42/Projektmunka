// Admin termék űrlapok segédfüggvényei (új termék, gyors ár/készlet szerkesztés)

// Szám egy number mező értékéből. Number()-t használunk: a böngésző az "1e3" értéket 1000-nek fogadja el,
// a parseInt viszont 1-et adna belőle. Az üres mező NaN (a Number('') 0 lenne).
function mezoSzam(ertek) {
  const szoveg = String(ertek ?? '').trim();
  return szoveg === '' ? NaN : Number(szoveg);
}

// Az új termék űrlapjából a szervernek küldött adat
export function ujTermekAdat({ nev, kategoriaId, ar, keszlet, leiras, kepUrl }) {
  return {
    nev: nev.trim(),
    kategoria_id: kategoriaId ? Number(kategoriaId) : null,
    ar: mezoSzam(ar),
    keszlet_db: mezoSzam(keszlet),
    leiras: leiras.trim(),
    kep_url: kepUrl.trim() || undefined,
  };
}

// Gyors szerkesztés: az ár legalább 1, a készlet legalább 0 egész szám. Hibás értéknél null.
// (Üres készlet mezőnél is null, különben a készlet csendben 0-ra állna.)
export function arKeszletEllenorzes(arErtek, keszletErtek) {
  const ar = mezoSzam(arErtek);
  const keszlet = mezoSzam(keszletErtek);
  if (!Number.isInteger(ar) || ar < 1 || !Number.isInteger(keszlet) || keszlet < 0) return null;
  return { ar, keszlet_db: keszlet };
}
