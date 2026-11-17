// Egyedi főzet árazása a szerveren (a kliens által küldött árat nem fogadjuk el)
// Az árak ezüstben vannak, és egyezniük kell a client/src/data/ingredients.js értékeivel.

const MAX_HOZZAVALO = 3;
const FOZESI_DIJ = 20;

const HOZZAVALO_ARAK = {
  holdfu: 12, biborgyoker: 18, aranylevel: 22, kodvirag: 15,
  ametiszt: 28, tuzopal: 34, jegkvarc: 26, obszidian: 30,
  sarkanyver: 40, tengerhab: 20, fenyharmat: 24, arnyekkivonat: 32,
  izzogomba: 14, legyolo: 16, melysegimoha: 10, kodgomba: 13,
  fonixtoll: 38, sellopikkely: 25, hobagolytoll: 21, sarkanypikkely: 36,
  csillaghullas: 27, ustokos: 29, napfogyatkozas: 33, rozsakvarc: 19,
};

// Az egyedi főzet ára a hozzávalók alapján, vagy null, ha a lista érvénytelen
// (nem tömb, üres, túl hosszú, ismeretlen vagy ismétlődő hozzávaló)
function priceCustomPotion(osszetevok) {
  if (!Array.isArray(osszetevok) || osszetevok.length === 0 || osszetevok.length > MAX_HOZZAVALO) {
    return null;
  }
  if (new Set(osszetevok).size !== osszetevok.length) return null;

  let ar = FOZESI_DIJ;
  for (const id of osszetevok) {
    if (typeof id !== 'string' || !Object.hasOwn(HOZZAVALO_ARAK, id)) return null;
    ar += HOZZAVALO_ARAK[id];
  }
  return ar;
}

module.exports = { priceCustomPotion, HOZZAVALO_ARAK, FOZESI_DIJ, MAX_HOZZAVALO };
