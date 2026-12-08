# Potion Brewery – heti feladatbontás – Hanna

| Csapattag | Szerep | GitHub |
|---|---|---|
| Hanna | Frontend | feketehanna |

## Project Scope (2026.09.07 – 09.13)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Hanna | Frontend | Adatmodell ábra, Webshop Relációs séma |

### Részletek

#### Hanna – Webshop relációs séma

**A feladat röviden:** Mielőtt bárki kódolni kezd, el kell dönteni, milyen adatokat tárol a webshop, és ezek hogyan kapcsolódnak egymáshoz.

**Hogyan valósult meg:** A relációs séma egy ábra (`Docs/pics/Relacios_sema.png`), ami megmutatja a táblákat (felhasználók, termékek, kategóriák, rendelések…) és a köztük lévő nyilakat, vagyis az idegen kulcsokat. Ez lett később Boti `schema.sql`-jének a tervrajza.

#### Hanna – Adatmodell ábra

**A feladat röviden:** Egy ábra arról, hogy milyen „dolgok” (entitások) vannak a webshopban, és mi milyen tulajdonsággal rendelkezik.

**Hogyan valósult meg:** Hanna megrajzolta és feltöltötte az `adatmodell.png`-t (`Docs/pics/adatmodell.png`). Ez magasabb szintű, mint a relációs séma: nem SQL táblákban gondolkodik, hanem fogalmakban, pl. „a Felhasználó lead egy Rendelést, a Rendelésben Termékek vannak”. Az első feltöltésnél elírás volt a fájlnévben (`adatmodall.png`), ezt egy külön commit javította. Kódrészlet itt nincs, a feladat lényege maga a kép.

---

## 1. hét – Alapozás és infrastruktúra (09.14 – 09.20)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Hanna | Frontend | React projekt inicializálása Vite-tal, React Router alap útvonalak |

### Részletek

#### Hanna – React projekt Vite-tal, React Router

**A feladat röviden:** Létre kellett hozni a frontend projektet, és beállítani, hogy különböző URL-eken különböző oldalak jelenjenek meg.

**Hogyan valósult meg:** A **Vite** egy eszköz, ami egy paranccsal (`npm create vite@latest`) legenerál egy kész React projektet, fejlesztés közben pedig villámgyorsan frissíti a böngészőt. A `client/vite.config.js`-ben a szerver is `0.0.0.0`-ra van kötve, a backendhez hasonlóan:

```js
export default defineConfig({
  plugins: [react()],
  server: { host: '0.0.0.0', port: 5173 }
});
```

A **React Router** dönti el, hogy melyik URL-hez melyik oldal tartozik. Ettől lesz a webshop „többoldalas”, pedig valójában egyetlen HTML oldal, és a React cserélgeti a tartalmat. Az `App.jsx`-ben:

```jsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/termekek" element={<Shop />} />
    <Route path="/termekek/:id" element={<ProductDetail />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
</BrowserRouter>
```

A `:id` egy változó: a `/termekek/5` az 5-ös termék oldalát nyitja meg. A `*` pedig minden más címet elkap, oda jön a „nincs ilyen oldal” üzenet.

---

## 2. hét – Adatbázis & backend kapcsolatok (09.21 – 09.27)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Hanna | Frontend | Navbar komponens ikonokkal, Footer komponens linkekkel |

### Részletek

#### Hanna – Navbar ikonokkal, Footer linkekkel

**A feladat röviden:** A fejléc (logó, menüpontok, kereső, profil és kosár ikon) és a lábléc (linkek, infók) megépítése, amik minden oldalon látszanak.

**Hogyan valósult meg:** Az ikonok a **lucide-react** csomagból jönnek, ami egy ikonkönyvtár: komponensként importálod őket, és már ott is van egy szép SVG ikon. A `components/Navbar.jsx`:

```jsx
import { Menu, Search, ShoppingBag, User } from 'lucide-react';

<button className="nav-icon-btn cart-btn" onClick={onOpenCart}>
  <ShoppingBag size={21} />
</button>
```

A linkek nem sima `<a href>`-ek, hanem a React Router `<Link>` komponensei, így kattintásra nem töltődik újra az egész oldal, csak a tartalom cserélődik:

```jsx
<Link to="/termekek">Termékek</Link>
<Link to="/blog">Blog</Link>
```

A `Footer.jsx` oszlopokba rendezett linkeket tartalmaz (Felfedezés, Fiók, Projekt). Az „import hiba” commit egy rosszul beírt ikonnevet javított: ha olyan ikont importálsz, ami nem létezik, az egész oldal fehér képernyővel elszáll.

---

## 3. hét – Regisztráció és Bejelentkezés (09.28 – 10.04)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Hanna | Frontend | Belépés felugró ablak (LoginModal), AuthContext a bejelentkezett felhasználóhoz |

### Részletek

#### Hanna – LoginModal és AuthContext

**A feladat röviden:** Egy felugró belépő ablak, és egy közös „memória”, amiből az egész alkalmazás tudja, hogy be van-e lépve valaki, és ha igen, kicsoda.

**Hogyan valósult meg:** A **modal** egy felugró ablak az oldal fölött. A `components/LoginModal.jsx` sötét, elmosott háttér fölé teszi a belépő űrlapot. Kívülre kattintva vagy Esc-re bezárul:

```jsx
useEffect(() => {
  const handleKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [isOpen, onClose]);
```

Az **AuthContext** (`context/AuthContext.jsx`) a lényegesebb rész. Ez egy közös tároló, amit bármelyik komponens elér, így nem kell a felhasználó adatait komponensről komponensre adogatni. Belépéskor a tokent a böngésző `localStorage`-ába menti, így oldalfrissítés után sem kell újra belépni:

```jsx
const login = async (email, jelszo) => {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase(), jelszo })
  });
  const data = await readJson(res);
  if (!res.ok) throw new Error(data.error || 'Sikertelen bejelentkezés');

  localStorage.setItem('potion_token', data.token);
  setUser(data.user);
  setToken(data.token);
};
```

Induláskor, ha van elmentett token, a Context megkérdezi a szervert (`GET /api/auth/me`), hogy kié, és ha a token már lejárt, automatikusan kiléptet. Bárhol az appban elég ennyi: `const { user, isAdmin } = useContext(AuthContext)`.

---

## 4. hét – Termékek Megjelenítése és Keresés (10.05 – 10.11)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Hanna | Frontend | Főoldali akció banner és kiemelt ajánlatok, kereső modal ablak |

### Részletek

#### Hanna – Akció banner, kiemelt ajánlatok, kereső modal

**A feladat röviden:** A főoldalra egy feltűnő akciós banner és egy kiemelt termékek blokk, plusz a kereső felugró ablak felülete.

**Hogyan valósult meg:** Az akció banner egy külön komponens lett (`PromoBanner.jsx`, az akkori verzió), színátmenetes háttérrel és egy „KORLÁTOZOTT AJÁNLAT” címkével:

```jsx
function PromoBanner() {
  return (
    <section className="promo-banner-container">
      <div className="promo-badge">
        <Flame size={18} /> <span>KORLÁTOZOTT AJÁNLAT</span>
      </div>
      <h2 className="promo-title">Akció !!!!</h2>
      <p>Minden sárkányvér kivonat és tűzállósági olaj most <strong>20% engedménnyel</strong> érhető el!</p>
    </section>
  );
}
```

A kiemelt ajánlatok (`components/FeaturedProducts.jsx`) lekérik a termékeket a szervertől, és az első négyet mutatják. Amíg tölt, szürke „csontváz” dobozok (skeleton) látszanak, hogy ne ugráljon az oldal:

```jsx
useEffect(() => {
  fetch(`${API_BASE_URL}/products`)
    .then(res => res.json())
    .then(data => setProducts(data.slice(0, 4)))
    .finally(() => setLoading(false));
}, []);
```

A `useEffect(..., [])` azt jelenti, hogy „ez fusson le egyszer, amikor a komponens megjelenik”. A kereső modal (`components/SearchModal.jsx`) első verziója a beviteli mező és az ablak kinézete volt („írd ide mit szeretnél”), a találatok bekötése Ricsi feladata volt.

---

## 5. hét – Kosár funkció (10.12 – 10.18)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Hanna | Frontend | Becsúszó kosár Drawer, CartContext és kosár számláló jelvény |

### Részletek

#### Hanna – Kosár Drawer, CartContext, számláló jelvény

**A feladat röviden:** Egy jobbról becsúszó kosár panel, egy közös kosár „memória” az egész alkalmazásnak, és egy kis piros szám a kosár ikonon, ami mutatja, hány termék van benne.

**Hogyan valósult meg:** A **CartContext** (`context/CartContext.jsx`) ugyanazon az elven működik, mint az AuthContext: egy közös tároló, ami az egész appban elérhető. Két üzemmódja van. Vendégként a kosár a böngésző `localStorage`-ában él, belépve viszont a szerveren. Belépéskor a vendég kosár tartalmát automatikusan átviszi a szerverre, így nem vész el, amit kilépve pakoltál össze:

```jsx
const addToCart = async (product, quantity = 1) => {
  updateLocalCartAdd(product, quantity);   // azonnal frissül a felület, nem kell várni
  if (token) {
    await fetch(`${API_BASE_URL}/cart`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ termekId: product.termek_id || product.id, mennyiseg: quantity })
    });
    await loadServerCart();   // a szerver a főnök: átvesszük az ő állapotát
  }
};

const totalItemCount = allItems.reduce((acc, item) => acc + item.mennyiseg, 0);
```

A `reduce` összeadja az összes tétel darabszámát, ebből lesz a jelvényen lévő szám. A Navbarban a jelvény csak akkor jelenik meg, ha van valami a kosárban:

```jsx
<ShoppingBag size={21} />
{cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
```

A `CartDrawer.jsx` ugyanaz a becsúszó minta, mint az oldalmenü, csak jobbról jön (`animate-slide-in-right`), és alul kiírja a végösszeget meg a „Tovább a rendeléshez” gombot.

---

## 6. hét – Checkout és rendelés leadás (10.19 – 10.25)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Hanna | Frontend | Pénztár (Checkout) űrlap szállítási adatokkal, rendelés sikeres oldal |

### Részletek

#### Hanna – Checkout űrlap, rendelés sikeres oldal

**A feladat röviden:** A pénztár oldal, ahol megadod a neved, emailed és szállítási címed, és leadod a rendelést. Utána egy köszönő oldal a rendelésszámmal.

**Hogyan valósult meg:** A `pages/Checkout.jsx` egy űrlap. Ha be vagy lépve, előre kitölti a neved és emailed az AuthContextből. Beküldéskor először a kliensen ellenőriz (üres-e a kosár, jó-e az email), aztán összerakja a rendelést és elküldi:

```jsx
const [vasarloNev, setVasarloNev] = useState(user?.nev || '');
const [szallitasiCim, setSzallitasiCim] = useState('');
const [birodalom, setBirodalom] = useState('Központi Hercegség');

const formattedAddress = `${birodalom}, ${szallitasiCim.trim()}`;
const res = await fetch(`${API_BASE_URL}/orders`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ vasarloNev, vasarloEmail, szallitasiCim: formattedAddress, items: cartItems.map(...) })
});
```

A fantasy hangulat kedvéért a cím egy „birodalom” választóval kezdődik, és van „hollóposta megjegyzés” mező is. Siker esetén a kosár kiürül, és a React Router átvisz a `/rendeles-sikeres` oldalra. A rendelésszámot és a végösszeget a navigáció „állapotában” (state) viszi magával:

```jsx
await clearCart();
navigate('/rendeles-sikeres', { state: { orderId: data.orderId, total: vegosszeg } });
```

Az `OrderSuccess.jsx` ezt olvassa ki (`location.state`), és kiírja, hogy „Köszönjük, a rendelésed száma: #…”. Ha valaki rendelés nélkül, közvetlenül nyitja meg az oldalt, nem mutat kitalált rendelésszámot.

---

## 7. hét – Admin dashboard alapok (10.26 – 11.01)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Hanna | Frontend | Védett AdminLayout navigációval, új varázsital űrlap, frontend újratervezés |

### Részletek

#### Hanna – Védett AdminLayout, új varázsital űrlap, frontend újratervezés

**A feladat röviden:** Egy admin keret oldalsó menüvel, amit csak admin lát, egy űrlap új termék felvételéhez, és az egész frontend kinézetének újratervezése.

**Hogyan valósult meg:** Az `AdminLayout.jsx` minden admin oldalt körbeölel. Ha nem admin nyitja meg, a tartalom helyett egy „Hozzáférés megtagadva” kártyát kap:

```jsx
function AdminLayout({ children }) {
  const { user, loading, isAdmin } = useContext(AuthContext);
  if (loading) return <div className="admin-loading">Adminisztrációs jogosultságok vizsgálata...</div>;

  if (!user || !isAdmin) {
    return (
      <div className="admin-forbidden-card">
        <ShieldAlert size={48} />
        <h2>Hozzáférés megtagadva!</h2>
      </div>
    );
  }
  return (
    <div className="admin-layout-container">
      <aside className="admin-sidebar">{/* Termékek, Új termék, Rendelések linkek */}</aside>
      <section className="admin-content-area">{children}</section>
    </div>
  );
}
```

Fontos: ez csak a felületet rejti el. A valódi védelmet a szerver adja (lásd `requireAdmin`), hiszen a frontend kódját bárki átírhatja a böngészőben.

Az új varázsital űrlap (`pages/AdminAddProduct.jsx`) a kategóriákat a szervertől kéri le (nem kézzel beírt lista), és a kitöltött adatokat a `POST /api/products` végpontra küldi az admin tokennel:

```jsx
const res = await fetch(`${API_BASE_URL}/products`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
  body: JSON.stringify({ nev, kategoria_id: Number(kategoriaId), ar: parseInt(ar, 10), keszlet_db: parseInt(keszlet, 10), leiras, kep_url })
});
```

A frontend újratervezés („Frontend újratervezés” commit) egy nagy ráncfelvarrás volt: új elrendezés, új komponens kinézetek, és a kategóriák a főoldali „polcra” költöztek, ahol minden kategória egy kis animált üvegcse.

---

## 8. hét – Admin funkciók (11.02 – 11.08)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Hanna | Frontend | UI frissítés: futó sáv, új menü, Blog/Kapcsolat/Hamarosan oldalak, új színvilág |

### Részletek

#### Hanna – UI frissítés: futó sáv, új menü, új oldalak, új színvilág

**A feladat röviden:** Új dizájn: az oldal tetején egy folyamatosan futó hírsáv, új menüszerkezet, három új oldal (Blog, Kapcsolat, Hamarosan), és egy világosabb, fiatalosabb színvilág.

**Hogyan valósult meg:** A futó sáv (`components/AnnouncementTicker.jsx`) kitalált rendeléseket, akciókat, tippeket és vicceket görget. A trükk, hogy a listát **kétszer** rakja ki egymás után: a CSS animáció a felénél újraindul, és mivel ott pont ugyanaz a tartalom van, a hurok varrat nélküli, nem látszik a vége:

```jsx
const UZENETEK = [
  { jel: '🧪', szoveg: 'Elf_Lilla hat manaitalt rendelt' },
  { jel: '🏷️', szoveg: '-15% minden Elixírre a hétvégén' },
  { jel: '💡', szoveg: 'Tipp: a gyógyitalt a harc előtt idd meg, ne utána' },
  // ...
];
const lista = [...UZENETEK, ...UZENETEK];
```

Az új menü a Navbarban: Termékek, Blog, Hamarosan és Kapcsolat. A Belépés link kikerült, a belépés a jobb felső profil ikonról nyílik. A Kapcsolat oldalon a csapattagok fantasy karakterosztályokkal és mondásokkal szerepelnek, és van egy valódi email cím is. Az új színvilágot a 1. heti CSS változók átírása adta, a komponensekhez nem kellett nyúlni, pont ezért éri meg változókat használni:

```css
:root {
  --glass: #ffffff;        /* fehér háttér */
  --verdigris: #6d4aff;    /* lila kiemelőszín */
  --nav-bg: #f0f1f4;       /* szürke menüsáv */
  --sun: #ffd84d;
  --mint: #2bd9a6;
  --pink: #ff5fa2;
}
```

---

## 9. hét – Blog rendszer (11.09 – 11.15)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Hanna | Frontend | Blog oldal Markdown megjelenítéssel, blog találatok a keresőben |

### Részletek

#### Hanna – Blog oldal Markdown megjelenítéssel, blog találatok a keresőben

**A feladat röviden:** Egy blog lista oldal és egy cikk oldal, ami a Markdownban írt szöveget szépen formázva jeleníti meg. A keresőben pedig a blog találatokra kattintva meg kell nyílnia a cikknek.

**Hogyan valósult meg:** A **Markdown** egy egyszerű formázó nyelv: `**félkövér**`, `# Cím`, `- lista elem`. Az admin így írja a cikket, nekünk pedig HTML-lé kell alakítanunk. Ezt a `react-markdown` csomag csinálja, a `components/MarkdownView.jsx`-ben:

```jsx
function MarkdownView({ markdown }) {
  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}          // táblázatok, áthúzás stb.
        rehypePlugins={[rehypeSanitize]}     // kiszűri a veszélyes HTML-t
        components={{ img: MarkdownImage, a: MarkdownLink }}
      >
        {markdown || ''}
      </ReactMarkdown>
    </div>
  );
}
```

A `rehypeSanitize` biztonsági szempontból fontos: ha valaki `<script>` taget írna a cikkbe, az nem fut le. A linkeknél is csak `http(s)://`, `mailto:` és belső linkek mehetnek át, a `javascript:` kezdetűek nem. A `Blog.jsx` a legfrissebb cikket nagy kiemelt kártyán mutatja, a többit rácsban, a `BlogPost.jsx` pedig a slug alapján lekéri és megjeleníti a teljes cikket.

A keresőben a blog találatok `<Link>`-ek lettek, amik a cikk oldalára mutatnak, és kattintásra be is zárják a keresőt:

```jsx
{results.blogs.map(blog => (
  <Link key={blog.id} to={`/blog/${blog.slug}`} className="search-blog-item" onClick={onClose}>
    <h5>{blog.cim}</h5>
    <p>{blog.kivonat}</p>
  </Link>
))}
```

---

## 10. hét – Tesztelés, Hibajavítás, Polírozás (11.16 – 11.22)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Hanna | Frontend | Potion főző felület, új belépés/regisztráció, sötét mód és angol fordítás |

### Részletek

#### Hanna – Potion főző felület, új belépés/regisztráció, sötét mód, angol fordítás

**A feladat röviden:** Egy új „Főzetkeverő” oldal, ahol saját varázsitalt rakhatsz össze és megrendelheted. Egy cukibb belépő/regisztrációs oldal egy animált fekete cicával. Sötét mód, és az egész oldal angolul is.

**Hogyan valósult meg:** A **Főzetkeverő** (`pages/PotionBuilder.jsx`) egy drag & drop (fogd és vidd) felület: a hozzávalókat (gyógynövények, kristályok…) be lehet húzni az üstbe (`components/Cauldron.jsx`). Max. 3 hozzávaló fér bele, a folyadék színe pedig a hozzávalók színeinek keveréke. Az ár a főzési díj (20 ezüst) plusz a hozzávalók ára:

```jsx
const price = BASE_BREW_PRICE + picked.reduce((sum, i) => sum + i.ar, 0);
const potionColor = blend(picked.map((i) => i.szin), DEFAULT_LIQUID);

onDrop: (e) => {
  e.preventDefault();
  const ing = INGREDIENTS_BY_ID[e.dataTransfer.getData('text/plain')];
  if (ing && !full) addIngredient(ing);   // csak ha még nincs tele az üst
},
```

Elnevezés után a kész főzet `egyedi: true` jelöléssel a kosárba kerül, a rendelésnél pedig a szerver a hozzávalókból újraszámolja az árát (lásd Zalán, 3. pont).

Az új **belépés/regisztráció** oldalon (`pages/AuthPage.jsx`) egy SVG-ből rajzolt fekete cica (`components/BlackCat.jsx`) követi a szemével, melyik mezőbe gépelsz, jelszó gépelésekor eltakarja a szemét, hibánál lekonyulnak a fülei, sikeres belépésnél pedig ugrál örömében:

```jsx
const [catState, setCatState] = useState('idle');   // 'idle' | 'sad' | 'happy'

<BlackCat state={catState} lookX={look.x} lookY={look.y} isTypingPassword={activeField === 'jelszo'} />
```

A **sötét mód és a fordítás** egy közös Contextben él (`context/ThemeLangContext.jsx`). A sötét mód úgy működik, hogy a `<html>` elem kap egy `dark` osztályt, és erre a CSS átállítja a színváltozókat. Mivel minden komponens változókat használ, egy helyen átírva az egész oldal átszíneződik:

```css
html.dark {
  --glass: #0d0c18;
  --surface: #171528;
  --ink: #f3f1ff;
}
```

```jsx
useEffect(() => {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  localStorage.setItem('potion_theme', theme);   // következő látogatáskor is megmarad
}, [theme]);
```

A fordítás egy nagy szótár: minden szövegnek van egy kulcsa (pl. `'nav.products'`), és a `t()` függvény az aktuális nyelven adja vissza. A Navbarban a HU / EN gombokkal lehet váltani:

```jsx
const TRANSLATIONS = {
  hu: { 'nav.products': 'Termékek', 'nav.blog': 'Blog' },
  en: { 'nav.products': 'Products', 'nav.blog': 'Blog' },
};
const t = (key) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.hu[key] ?? key;

<Link to="/termekek">{t('nav.products')}</Link>
```

Az árak angolul „31 gold 2 silver” formában jelennek meg.
