// Mintaadatok az egyedi főzet kevergetőhöz.
// Az admin felület még nem kezeli a hozzávalókat, ezért itt tartjuk őket.
// ar: ezüstben (1 arany = 10 ezüst), szin: a folyadék színe az üstben

export const MAX_INGREDIENTS = 3;
export const BASE_BREW_PRICE = 20; // a főzés díja ezüstben
export const DEFAULT_LIQUID = '#4c3f9e';

export const INGREDIENT_CATEGORIES = [
  {
    id: 'novenyek',
    nev: 'Gyógynövények',
    leiras: 'Éjjel szedett levelek és gyökerek',
    ikon: 'leaf',
    hozzavalok: [
      { id: 'holdfu', nev: 'Holdfű', szin: '#7fd8a6', ar: 12, hatas: 'Csendes, ezüstös ragyogás' },
      { id: 'biborgyoker', nev: 'Bíborgyökér', szin: '#b83b8f', ar: 18, hatas: 'Mély, sötét édesség' },
      { id: 'aranylevel', nev: 'Aranylevél', szin: '#e6c84a', ar: 22, hatas: 'Meleg, napsütötte fény' },
      { id: 'kodvirag', nev: 'Ködvirág', szin: '#a9c7ff', ar: 15, hatas: 'Könnyed, felhős lehelet' },
    ],
  },
  {
    id: 'kristalyok',
    nev: 'Kristályok',
    leiras: 'Hegyek mélyén érlelt szilánkok',
    ikon: 'gem',
    hozzavalok: [
      { id: 'ametiszt', nev: 'Ametiszt-szilánk', szin: '#9b6dff', ar: 28, hatas: 'Tiszta gondolatok' },
      { id: 'tuzopal', nev: 'Tűzopál', szin: '#ff7a3d', ar: 34, hatas: 'Izzó bátorság' },
      { id: 'jegkvarc', nev: 'Jégkvarc', szin: '#7fd4ff', ar: 26, hatas: 'Hűvös nyugalom' },
      { id: 'obszidian', nev: 'Obszidián', szin: '#4a4580', ar: 30, hatas: 'Védelem az árnyak ellen' },
    ],
  },
  {
    id: 'eszenciak',
    nev: 'Esszenciák',
    leiras: 'Sűrített varázserő cseppekben',
    ikon: 'droplets',
    hozzavalok: [
      { id: 'sarkanyver', nev: 'Sárkányvér', szin: '#e5384f', ar: 40, hatas: 'Vad, lobogó erő' },
      { id: 'tengerhab', nev: 'Tengerhab', szin: '#29b6c9', ar: 20, hatas: 'Hullámzó könnyedség' },
      { id: 'fenyharmat', nev: 'Fényharmat', szin: '#ffe27a', ar: 24, hatas: 'Hajnali derű' },
      { id: 'arnyekkivonat', nev: 'Árnyékkivonat', szin: '#5b5f9e', ar: 32, hatas: 'Titokzatos csend' },
    ],
  },
  {
    id: 'gombak',
    nev: 'Gombák & Moha',
    leiras: 'Barlangok és mocsarak csodái',
    ikon: 'sprout',
    hozzavalok: [
      { id: 'izzogomba', nev: 'Izzógomba', szin: '#2bd9a6', ar: 14, hatas: 'Lágy, zöldes fény' },
      { id: 'legyolo', nev: 'Rózsás légyölő', szin: '#ff6b8a', ar: 16, hatas: 'Játékos szikrázás' },
      { id: 'melysegimoha', nev: 'Mélységi moha', szin: '#3e9b5a', ar: 10, hatas: 'Földszagú erő' },
      { id: 'kodgomba', nev: 'Ködgomba', szin: '#c9b8e8', ar: 13, hatas: 'Puha, álmos varázs' },
    ],
  },
  {
    id: 'tollak',
    nev: 'Tollak & Pikkelyek',
    leiras: 'Csodalények hullatott ajándékai',
    ikon: 'feather',
    hozzavalok: [
      { id: 'fonixtoll', nev: 'Főnixtoll', szin: '#ff9a3c', ar: 38, hatas: 'Újjászülető láng' },
      { id: 'sellopikkely', nev: 'Sellőpikkely', szin: '#4fe3c1', ar: 25, hatas: 'Tengeri dallam' },
      { id: 'hobagolytoll', nev: 'Hóbagolytoll', szin: '#dfe6f7', ar: 21, hatas: 'Éjszakai éleslátás' },
      { id: 'sarkanypikkely', nev: 'Sárkánypikkely', szin: '#3fae6a', ar: 36, hatas: 'Páncélozott kitartás' },
    ],
  },
  {
    id: 'csillagpor',
    nev: 'Csillagpor',
    leiras: 'Lehullott csillagok maradéka',
    ikon: 'sparkles',
    hozzavalok: [
      { id: 'csillaghullas', nev: 'Csillaghullás-por', szin: '#ffd84d', ar: 27, hatas: 'Kívánságok fénye' },
      { id: 'ustokos', nev: 'Üstökösszikra', szin: '#ff5fa2', ar: 29, hatas: 'Gyors, tüzes pezsgés' },
      { id: 'napfogyatkozas', nev: 'Napfogyatkozás-por', szin: '#8a7bff', ar: 33, hatas: 'Rejtett erők ébredése' },
      { id: 'rozsakvarc', nev: 'Rózsakvarc-por', szin: '#ffb3d1', ar: 19, hatas: 'Szelíd, rózsás ragyogás' },
    ],
  },
];

// A főzet ára: főzési díj + a hozzávalók ára (a szerver ugyanígy számol, a kliens árát nem fogadja el)
export const brewPrice = (picked) => BASE_BREW_PRICE + picked.reduce((sum, i) => sum + i.ar, 0);

// Egy hozzávaló csak egyszer kerülhet az üstbe: az ismétlődő hozzávalós főzetet a szerver elutasítja
export const canAddIngredient = (picked, ing) =>
  picked.length < MAX_INGREDIENTS && !picked.some((p) => p.id === ing.id);

// Gyors keresés azonosító alapján (drag and drop adatátvitelhez)
export const INGREDIENTS_BY_ID = Object.fromEntries(
  INGREDIENT_CATEGORIES.flatMap((cat) =>
    cat.hozzavalok.map((item) => [item.id, { ...item, kategoria: cat.id }])
  )
);
