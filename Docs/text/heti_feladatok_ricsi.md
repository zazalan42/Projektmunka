# Potion Brewery – heti feladatbontás – Ricsi

| Csapattag | Szerep | GitHub |
|---|---|---|
| Ricsi | Frontend | szvrichi |

## Project Scope (2026.09.07 – 09.13)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Ricsi | Frontend | Frontend felület: layout és stílusok, űrlapok, kosár és rendelés nézetek, admin felületek, reszponzív nézet |

---

## 1. hét – Alapozás és infrastruktúra (09.14 – 09.20)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Ricsi | Frontend | Globális CSS stílusok és változók, reszponzív oldal layout keret, README bővítése |

### Részletek

#### Ricsi – Globális CSS, reszponzív layout keret, README bővítés

**A feladat röviden:** Közös stílusalapok (színek, betűk, méretek) az egész oldalnak, plusz egy keret, amibe minden oldal belekerül (fejléc, tartalom, lábléc), és ami telefonon is jól néz ki.

**Hogyan valósult meg:** A `client/src/styles/global.css` elején **CSS változók** vannak. Ezek olyanok, mint a programozásban a változók: a színt egyszer adod meg, és mindenhol arra hivatkozol. Ha át akarod színezni az oldalt, elég egy helyen átírni.

```css
:root {
  --ink: #1e1b4b;          /* szöveg színe */
  --verdigris: #6d4aff;    /* fő lila szín */
  --radius-button: 10px;
  --container: 1200px;     /* a tartalom maximális szélessége */
  --gutter: clamp(1.25rem, 4vw, 3rem);  /* oldalsó margó, ami a képernyővel együtt nő */
}

.gomb { background: var(--verdigris); }
```

A `Layout.jsx` a keret: minden oldal a `children` helyére kerül, a fejléc és a lábléc pedig mindig ugyanott marad.

```jsx
function Layout({ children, header, footer }) {
  return (
    <div className="layout-wrapper">
      <header className="layout-header">{header}</header>
      <main className="layout-main">
        <div className="layout-container">{children}</div>
      </main>
      <footer className="layout-footer">{footer}</footer>
    </div>
  );
}
```

A „reszponzív” azt jelenti, hogy a tartalom a képernyőhöz igazodik: a `--container` és a `clamp()` miatt nagy monitoron sem nyúlik szét, telefonon pedig nem lóg ki. A README-be Ricsi beírta a projekt leírását is.

---

## 2. hét – Adatbázis & backend kapcsolatok (09.21 – 09.27)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Ricsi | Frontend | Oldalsó menü (Drawer) komponens, kategóriák dinamikus listázása animációval |

### Részletek

#### Ricsi – Oldalsó menü (Drawer), kategóriák animációval

**A feladat röviden:** Egy oldalról becsúszó menü (főleg mobilra), amiben a termékkategóriák lenyitható almenüben jelennek meg, animációval.

**Hogyan valósult meg:** A „drawer” (fiók) egy panel, ami a képernyő széléről csúszik be. Mögötte egy sötét réteg (overlay) van, amire kattintva bezárul. Az első változat még csak egy váz volt bezárás gombbal, utána jött a lenyitható kategória lista (`components/SideMenu.jsx`, az akkori verzió):

```jsx
const [categoriesOpen, setCategoriesOpen] = useState(true);

<div className="nav-item group-header" onClick={() => setCategoriesOpen(!categoriesOpen)}>
  <span>🧪 Termékek</span>
  {categoriesOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
</div>

{categoriesOpen && (
  <div className="submenu animate-fade-in">
    {categories.map((cat) => (
      <button key={cat.id} onClick={() => handleCategoryClick(cat.id)}>• {cat.name}</button>
    ))}
  </div>
)}
```

A `useState` a komponens memóriája: itt azt jegyzi meg, hogy nyitva van-e az almenü. A `categories.map(...)` minden kategóriából egy gombot csinál, vagyis a lista nincs kézzel egyesével megírva, hanem adatból generálódik. Az `animate-fade-in` CSS osztály adja a beúszó animációt. (A 7. heti újratervezésnél a kategóriák átkerültek a főoldali „polcra”, a drawer pedig egyszerű mobil menü lett.)

---

## 3. hét – Regisztráció és Bejelentkezés (09.28 – 10.04)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Ricsi | Frontend | Regisztrációs űrlap mezővalidációval, profil lenyíló menü |

### Részletek

#### Ricsi – Regisztrációs űrlap validációval, profil lenyíló menü

**A feladat röviden:** A regisztrációs űrlap, ami már beküldés előtt szól, ha valamit rosszul töltöttél ki, és egy profil menü, ami mást mutat belépve és kilépve.

**Hogyan valósult meg:** A **mezővalidáció** azt jelenti, hogy a böngésző még elküldés előtt ellenőrzi a mezőket, így nem kell megvárni, hogy a szerver visszadobja. Mezőnként gyűjti a hibákat, és a hibás mező alá kiírja az üzenetet (ez ma az `AuthPage.jsx`-ben él):

```jsx
const validateForm = () => {
  const errs = {};
  if (mode === 'register' && (!nev.trim() || nev.trim().length < 2)) {
    errs.nev = t('auth.errName');
  }
  if (!email.trim()) errs.email = t('auth.errEmailReq');
  else if (!EMAIL_REGEX.test(email.trim())) errs.email = t('auth.errEmailInvalid');

  if (!jelszo) errs.jelszo = t('auth.errPassReq');
  else if (jelszo.length < 6) errs.jelszo = t('auth.errPassShort');

  return Object.keys(errs).length === 0;
};
```

Az `EMAIL_REGEX` egy minta, ami azt nézi, hogy „valami@valami.valami” formájú-e a szöveg. Ez a kliens oldali ellenőrzés csak kényelmi funkció, a szerver attól még mindent újra ellenőriz, mert a böngészőt meg lehet kerülni.

A profil menü (`components/ProfileDropdown.jsx`) az AuthContextből tudja, ki van belépve, és ehhez igazítja a tartalmát:

```jsx
{user ? (
  <>
    <h4>Szia, {user.nev}!</h4>
    <Link to="/rendelesek">Rendelések</Link>
    {isAdmin && <Link to="/admin">Adminisztráció</Link>}
    <button onClick={() => { logout(); onClose(); }}>Kijelentkezés</button>
  </>
) : (
  <>
    <button onClick={onOpenLogin}>Bejelentkezés</button>
    <button onClick={onOpenRegister}>Regisztráció</button>
  </>
)}
```

A `{feltétel ? A : B}` a JSX „ha-akkor-különben”-je, az `{isAdmin && ...}` pedig azt jelenti, hogy „csak akkor mutasd, ha admin”.

---

## 4. hét – Termékek Megjelenítése és Keresés (10.05 – 10.11)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Ricsi | Frontend | Blog és ajánlott termékek kártyák a főoldalon, élő keresési találatok |

### Részletek

#### Ricsi – Blog és ajánlott termék kártyák, élő keresési találatok

**A feladat röviden:** Kártyák a főoldalra (blog cikkek és termékek), és a keresőben azonnal, gépelés közben megjelenő találatok.

**Hogyan valósult meg:** A termékkártya (`components/ProductCard.jsx`) egy újrahasználható komponens, ami egy terméket kap, és megjeleníti a nevét, árát, kategóriáját. Ugyanez a kártya van a főoldalon, a boltban és a keresőben is. Ez a komponensek egyik nagy előnye: egyszer megírod, és bárhol használhatod.

Az **élő keresés** azt jelenti, hogy nem kell Entert nyomni, gépelés közben jönnek a találatok. Hogy ne menjen ki minden egyes billentyűleütésre egy kérés, van egy 250 ms-os késleltetés (ezt hívják *debounce*-nak): csak akkor keres, ha egy pillanatra abbahagytad a gépelést.

```jsx
useEffect(() => {
  if (!searchTerm.trim()) { setResults(EMPTY_RESULTS); return; }

  const timer = setTimeout(() => {
    fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(searchTerm.trim())}`)
      .then(res => res.json())
      .then(data => setResults({ products: data.products || [], blogs: data.blogs || [] }));
  }, 250);

  return () => clearTimeout(timer);   // ha közben újra gépeltél, a régi időzítőt eldobjuk
}, [searchTerm]);
```

Az `encodeURIComponent` biztonságossá teszi a szöveget az URL-ben (pl. a szóköz vagy az ékezetek miatt). A találatok kattintható termékkártyák, kattintásra a kereső be is zárul.

---

## 5. hét – Kosár funkció (10.12 – 10.18)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Ricsi | Frontend | Kosár tételek darabszámmal és törlés gombbal, fantasy valuta kijelzés |

### Részletek

#### Ricsi – Kosár tételek darabszámmal és törléssel, fantasy valuta

**A feladat röviden:** A kosárban lévő tételek listája +/- gombokkal, kuka ikonnal, és az árak „31 arany 2 ezüst” formában.

**Hogyan valósult meg:** A `components/CartItemList.jsx` minden tételhez kirak egy sort: név, egységár, +/- gombok, részösszeg és törlés gomb. A + gomb letiltódik, ha elérted a készletet:

```jsx
<button onClick={() => onUpdateQuantity(item.id, item.mennyiseg - 1)}><Minus size={14} /></button>
<span className="qty-number">{item.mennyiseg}</span>
<button
  onClick={() => onUpdateQuantity(item.id, item.mennyiseg + 1)}
  disabled={item.keszlet_db !== undefined && item.mennyiseg >= item.keszlet_db}
>
  <Plus size={14} />
</button>
<div className="cart-item-subtotal">{fmt(item.ar * item.mennyiseg)}</div>
<button onClick={() => onRemoveItem(item.id)}><Trash2 size={16} /></button>
```

Ha a - gombbal 0-ra viszed, a tétel törlődik. A fantasy valuta (`client/src/utils/currency.js`) a szerveres függvény frontend párja, és csak azt írja ki, ami nem nulla:

```js
export function formatFantasyCurrency(ezustTotal, lang = 'hu') {
  const arany = Math.floor(osszeg / 10);
  const ezust = osszeg % 10;
  if (arany > 0 && ezust > 0) return `${arany} arany ${ezust} ezüst`;   // 31 arany 2 ezüst
  else if (arany > 0) return `${arany} arany`;                           // 30 arany
  else return `${ezust} ezüst`;                                          // 7 ezüst
}
```

Az árakat mindenhol ezüstben, egész számként tároljuk, és csak kiíráskor alakítjuk át, így nem jönnek elő a tizedesvesszős pénzszámolás szokásos hibái.

---

## 6. hét – Checkout és rendelés leadás (10.19 – 10.25)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Ricsi | Frontend | Rendelés összegző nézet, saját rendelések nézet a profilban |

### Részletek

#### Ricsi – Rendelés összegző, saját rendelések nézet

**A feladat röviden:** A pénztár oldal jobb oldalán egy összesítő doboz (mit veszel, mennyiért), és a profilban egy oldal, ahol a korábbi rendeléseidet látod.

**Hogyan valósult meg:** Az `OrderSummary.jsx` kilistázza a tételeket, a részösszeget, a szállítást (ingyenes) és a végösszeget. Egy trükk benne: a „Rendelés véglegesítése” gomb fizikailag nincs benne az űrlapban (másik dobozban van), mégis azt küldi be a `form` attribútum miatt:

```jsx
{items.map(item => (
  <div key={item.id} className="summary-item-line">
    <span>{item.nev} x {item.mennyiseg}</span>
    <span>{fmt(item.ar * item.mennyiseg)}</span>
  </div>
))}

<button type="submit" form="checkout-form" disabled={loading || items.length === 0}>
  {loading ? 'Rendelés rögzítése...' : 'Rendelés véglegesítése'}
</button>
```

A `pages/MyOrders.jsx` a tokennel meghívja a `/api/orders/my-orders` végpontot, és kártyákon mutatja a rendeléseket: dátum, státusz, tételek, végösszeg. Ha nem vagy belépve, egy „Lépj be” gombot kapsz:

```jsx
fetch(`${API_BASE_URL}/orders/my-orders`, {
  headers: { 'Authorization': `Bearer ${token}` }
})
  .then(res => res.json())
  .then(data => setOrders(Array.isArray(data) ? data : []));
```

A profil menüben lévő „Rendelések” gomb ide visz.

---

## 7. hét – Admin dashboard alapok (10.26 – 11.01)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Ricsi | Frontend | Admin terméklista ár- és készletmódosítással, rendeléskezelő felület |

### Részletek

#### Ricsi – Admin terméklista ár/készlet módosítással, rendeléskezelő felület

**A feladat röviden:** Egy táblázat az összes termékről, ahol az admin helyben át tudja írni az árat és a készletet, plusz egy rendeléskezelő oldal, ahol egy legördülő menüvel váltható a rendelések státusza.

**Hogyan valósult meg:** Az `AdminProducts.jsx`-ben a „Szerkesztés” gombra a sor cellái beviteli mezőkké válnak (*inline editing*). Mentéskor csak az árat és a készletet küldi el, mert a szerver elfogad részleges módosítást is:

```jsx
const res = await fetch(`${API_BASE_URL}/products/${prod.id}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
  body: JSON.stringify({ ar, keszlet_db: keszlet })
});
```

Mentés előtt ellenőrzi, hogy az ár legalább 1, a készlet legalább 0 egész szám legyen. Az `AdminOrders.jsx` táblázatban mutatja az összes rendelést (ID, tételek, végösszeg, vásárló), minden sorban egy legördülő státuszváltóval:

```jsx
const handleStatusChange = async (orderId, newStatus) => {
  const res = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ statusz: newStatus })
  });
  // siker esetén csak a megváltozott sort frissítjük, nem töltjük újra az egészet
  setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, statusz: newStatus } : o)));
};
```

A státuszok színes címkét és ikont kapnak (Függőben = óra, Kiszállítva = teherautó, Teljesítve = pipa, Törölve = X), és fölül státusz szerint szűrni is lehet.

---

## 8. hét – Admin funkciók (11.02 – 11.08)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Ricsi | Frontend | Fizetési mód választás a pénztárban, profil ablak bezáró gomb |

### Részletek

#### Ricsi – Fizetési mód választás, profil ablak bezáró gomb

**A feladat röviden:** A pénztárban választani kell tudni utánvét és bankkártya között. A profil ablakra pedig egy X gomb kellett, hogy be lehessen zárni.

**Hogyan valósult meg:** A fizetési mód két **rádiógomb** (amiből egyszerre csak egy lehet kiválasztva) a `pages/Checkout.jsx`-ben. A választás egy state-be kerül, és a rendeléssel együtt megy a szervernek:

```jsx
const [fizetesiMod, setFizetesiMod] = useState('utanvet');

<input type="radio" name="fizetesiMod" value="utanvet"
  checked={fizetesiMod === 'utanvet'} onChange={(e) => setFizetesiMod(e.target.value)} />
<input type="radio" name="fizetesiMod" value="bankkartya"
  checked={fizetesiMod === 'bankkartya'} onChange={(e) => setFizetesiMod(e.target.value)} />
```

Ha a szerver `checkoutUrl`-t küld vissza (bankkártyánál), a böngésző átirányít a Stripe-ra. Biztonsági okból csak `https://` címre enged tovább:

```jsx
if (data.checkoutUrl && /^https:\/\//.test(data.checkoutUrl)) {
  window.location.href = data.checkoutUrl;
}
```

Egy külön commit a rádiógombok elrendezését javította (szépen egymás alá, a felirattal egy vonalba). A profil ablak X gombja (`ProfileDropdown.jsx`) az `autoFocus` miatt megnyitáskor azonnal fókuszba kerül, így billentyűzettel is egyből bezárható:

```jsx
<button type="button" className="profile-close-btn" onClick={onClose} aria-label="Bezárás" autoFocus>
  <X size={20} />
</button>
```

---

## 9. hét – Blog rendszer (11.09 – 11.15)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Ricsi | Frontend | Admin blog szerkesztő Markdownnal, képfeltöltéssel és élő előnézettel |

### Részletek

#### Ricsi – Admin blog szerkesztő Markdownnal, képfeltöltéssel, élő előnézettel

**A feladat röviden:** Egy szerkesztő felület, ahol az admin megírja a cikket. Formázó gombok (félkövér, cím, lista…), képfeltöltés, és mellette élőben látszik, hogy fog kinézni a kész cikk.

**Hogyan valósult meg:** A formázó gombok logikája külön fájlba került (`client/src/utils/markdown-edit.js`), „tiszta függvényekként”: szöveget és kijelölést kapnak, és az új szöveget adják vissza. Ettől könnyű őket tesztelni. Pl. a félkövér gomb a kijelölt szöveget `**` közé teszi:

```js
export function wrapSelection(text, start, end, before, after, placeholder) {
  let kijelolt = text.slice(start, end);
  if (start === end && placeholder) kijelolt = placeholder;   // nincs kijelölés -> mintaszöveg
  const ujSzoveg = text.slice(0, start) + before + kijelolt + after + text.slice(end);
  return { text: ujSzoveg, selectionStart: start + before.length, selectionEnd: start + before.length + kijelolt.length };
}
// wrapSelection('szia vilag', 5, 10, '**', '**')  ->  'szia **vilag**'
```

Ehhez tesztek is készültek (`markdown-edit.test.js`, 8 db, mind zöld). A képfeltöltés `FormData`-val küldi a fájlt a szerverre, és a visszakapott URL-t Markdown kép formában (`![](...)`) beszúrja oda, ahol a kurzor áll:

```jsx
const formData = new FormData();
formData.append('kep', file);
const res = await fetch(`${API_BASE_URL}/admin/blog/upload`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: formData,
});
```

Az **élő előnézet** egyszerűbb, mint hangzik: ugyanaz a `MarkdownView` komponens, amit a blog oldal is használ, megkapja a szerkesztő aktuális szövegét. Minden leütésnél frissül a state, a React pedig újrarajzolja az előnézetet:

```jsx
<textarea ref={textareaRef} value={tartalom} onChange={(e) => setTartalom(e.target.value)} />
<div className="blog-preview">
  <MarkdownView markdown={tartalom} />
</div>
```

Mentésnél lehet piszkozatként menteni vagy közzétenni. Új cikknél `POST`, szerkesztésnél `PUT` megy ki. Egy javító commit rendbe tette, hogy ha szerkesztés közben az „Új bejegyzés” menüre kattintasz, üres űrlapot kapj, ne a régi cikk szövegét.

---

## 10. hét – Tesztelés, Hibajavítás, Polírozás (11.16 – 11.22)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Ricsi | Frontend | Reszponzív és mobil nézet tesztelése, felületi hibák javítása |

### Részletek

#### Ricsi – Reszponzív és mobil nézet, felületi hibák javítása

**A feladat röviden:** Végignézni az oldalt telefonon és tableten, és mindent megjavítani, ami szétcsúszik, kilóg vagy nem kattintható, plusz a menet közben talált felületi hibákat.

**Hogyan valósult meg:** A reszponzivitás kulcsa a CSS **media query**: olyan szabályok, amik csak egy bizonyos képernyőméret alatt lépnek életbe. Pl. a Navbarban 960 px alatt eltűnnek a menüpontok, és helyettük megjelenik a hamburger gomb (☰), ami az oldalmenüt nyitja. A kereső pedig egy sima nagyító ikonná zsugorodik (`components/Navbar.css`):

```css
@media (max-width: 960px) {
  .navbar-links { display: none; }          /* a széles menü eltűnik */
  .menu-btn { display: inline-flex; }       /* megjelenik a hamburger gomb */

  .nav-search {                             /* a keresőmezőből ikon lesz */
    width: 40px;
    height: 40px;
    padding: 0;
    border-radius: 50%;
  }
}

@media (max-width: 480px) { /* még kisebb telefonokra külön finomhangolás */ }
```

Összesen 19 ilyen media query van a projektben (fejléc, termékrács, pénztár, admin táblázatok…). Az oldalmenü ugyanazokat a pontokat kapta, mint a fejléc, és Esc-re is bezárul. A javított felületi hibák között volt például, hogy a profil menü nem létező oldalakra mutatott („Profil adatok”, „Értékelések”, ezek kikerültek), és a régi `/bejelentkezes` és `/regisztracio` címek most a belépő ablakot nyitják meg, nem egy üres oldalt:

```jsx
useEffect(() => {
  if (location.pathname === '/bejelentkezes') {
    setAuthModalMode('login');
    setAuthModalOpen(true);
    navigate('/', { replace: true });
  }
}, [location.pathname]);
```

A modális ablakok (kosár, kereső, menü, profil) mind kaptak Esc-re bezárást és `aria-label`-eket, így képernyőolvasóval és billentyűzettel is használhatók.
