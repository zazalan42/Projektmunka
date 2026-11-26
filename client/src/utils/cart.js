// Kosár segédfüggvények: tiszta függvények, a CartContext, a kosár és a pénztár használja

// Bankkártyával a Stripe legalább 175 Ft-ot terhel, ez 18 ezüst (a szerver is ellenőrzi)
export const KARTYA_MIN_EZUST = 18;

// A böngészőben tárolt kosár beolvasása. Hibás JSON vagy sérült tétel (pl. kézzel átírt localStorage)
// esetén sem omlik össze az oldal: a használhatatlan tételeket kihagyjuk.
export function parseStoredCart(raw) {
  let value;
  try {
    value = JSON.parse(raw);
  } catch (_) {
    return [];
  }
  if (!Array.isArray(value)) return [];
  return value.filter((i) =>
    i && typeof i === 'object' && i.id != null &&
    Number.isInteger(i.mennyiseg) && i.mennyiseg > 0 &&
    Number.isFinite(Number(i.ar))
  );
}

// Tétel hozzáadása a helyi kosárhoz. Azonos terméknél a darabszám nő, de a készletnél nem lehet több
// (a + gomb is eddig enged, és a szerver úgyis elutasítaná a rendelést).
export function addToLocalCart(items, product, quantity) {
  const targetId = product.termek_id || product.id;
  const azonos = (i) => Number(i.termek_id || i.id) === Number(targetId);
  const exist = items.find(azonos);
  const keszlet = Number(product.keszlet_db ?? Infinity);
  const ujMennyiseg = (exist ? exist.mennyiseg : 0) + quantity;
  const mennyiseg = Number.isNaN(keszlet) ? ujMennyiseg : Math.min(ujMennyiseg, keszlet);
  if (mennyiseg <= 0) return items;

  if (exist) {
    return items.map((i) => (azonos(i) ? { ...i, mennyiseg } : i));
  }
  return [...items, { ...product, id: targetId, termek_id: targetId, mennyiseg }];
}

export const cartTotal = (items) => items.reduce((acc, item) => acc + item.ar * item.mennyiseg, 0);
export const cartCount = (items) => items.reduce((acc, item) => acc + item.mennyiseg, 0);

// A rendeléshez csak az azonosítót, ill. az egyedi főzet hozzávalóit és a darabszámot küldjük,
// az árat a szerver számolja (bolti terméknél az adatbázisból, egyedi főzetnél a hozzávalókból)
export function buildOrderItems(items) {
  return items.map((item) => (item.egyedi
    ? { egyedi: true, nev: item.nev, osszetevok: item.osszetevok, darabszam: item.mennyiseg }
    : { termek_id: item.termek_id || item.id, darabszam: item.mennyiseg }
  ));
}

// A szállítási cím a tartománnyal és a holló-megjegyzéssel együtt (a szerveren legfeljebb 500 karakter)
export function buildShippingAddress(birodalom, cim, megjegyzes = '') {
  const jegyzet = megjegyzes.trim();
  return `${birodalom}, ${cim.trim()}${jegyzet ? ` (${jegyzet})` : ''}`;
}
