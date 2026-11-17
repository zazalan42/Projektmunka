# Potion Brewery – heti feladatbontás

| Csapattag | Szerep | GitHub |
|---|---|---|
| Zalán | Backend (szerver, API) | zazalan42 |
| Boti | Backend (adatbázis, SQL) | Mccurlak1 |
| Hanna | Frontend | feketehanna |
| Ricsi | Frontend | szvrichi |

> Minden hét táblázata alatt ott van a feladatok részletes leírása: először pár mondat arról, hogy mi volt a feladat, aztán hogy ez hogyan jelent meg a projektben, kódrészlettel együtt. Ha valami szakszó nem világos, előbb nézz bele a lenti mini szótárba.

---

## Mini szótár (hogy ne kelljen guglizni)

| Szó | Mit jelent emberi nyelven? |
|---|---|
| **Frontend** | Amit a böngészőben látsz és nyomkodsz: gombok, oldalak, színek. Nálunk ez React-ben készült (`client/` mappa). |
| **Backend / szerver** | A háttérben futó program, amit nem látsz. Ő beszélget az adatbázissal, ő dönti el, mit szabad és mit nem (`server/` mappa). |
| **Adatbázis (MySQL)** | Egy nagy, rendezett Excel-tábla gyűjtemény. Itt vannak a termékek, a felhasználók, a rendelések. |
| **SQL** | Az a nyelv, amin az adatbázistól kérdezünk, pl. `SELECT * FROM termekek` = „add ide az összes terméket”. |
| **Tábla, sor, oszlop** | Pont mint Excelben: a `termekek` tábla egy sora egy termék, az oszlopai a név, az ár, a készlet stb. |
| **Elsődleges kulcs (PRIMARY KEY)** | Minden sor egyedi sorszáma (`id`), két sornak sosem lehet ugyanaz. |
| **Idegen kulcs (FOREIGN KEY)** | Egy másik tábla sorára mutató hivatkozás. Pl. a termék `kategoria_id`-ja megmondja, melyik kategóriába tartozik. |
| **JOIN** | Két tábla összefésülése egy lekérdezésen belül, pl. „a termék mellé hozd a kategória nevét és a képét is”. |
| **API** | A backend „ügyfélszolgálati ablaka”: a frontend ide küld kéréseket, és innen kap választ. |
| **Végpont (endpoint)** | Az API egy konkrét címe, pl. `GET /api/products`. Mindegyik egy dologért felel. |
| **GET / POST / PUT / DELETE** | A kérés fajtája: GET = lekérek valamit, POST = újat hozok létre, PUT = módosítok, DELETE = törlök. |
| **CRUD** | **C**reate, **R**ead, **U**pdate, **D**elete, vagyis létrehozás, olvasás, módosítás, törlés. Ez a négy alapművelet szinte minden adathoz kell. A fenti négy HTTP metódus pont ezekre van kiosztva. |
| **JSON** | Szöveges adatformátum, amiben a szerver és a frontend beszélget: `{ "nev": "Mana poti", "ar": 28 }`. |
| **Hash (bcrypt)** | A jelszót nem tároljuk el, csak egy belőle számolt „ujjlenyomatot”, amiből a jelszót nem lehet visszafejteni. |
| **JWT token** | Belépés után kapott digitális „karszalag”. Minden kérésnél felmutatod, és a szerver ebből tudja, ki vagy. |
| **Middleware** | Egy „portás” a végpont előtt: megnézi a kérést (pl. van-e token, admin vagy-e), és csak akkor enged tovább, ha minden oké. |
| **Tranzakció** | Több adatbázis-művelet egy csomagban: vagy mind sikerül, vagy egyik sem. Félig kész rendelés így nem maradhat. |
| **Komponens (React)** | Újrahasználható UI darab, pl. `Navbar`, `ProductCard`. Kb. mint egy LEGO kocka. |
| **State / Context (React)** | A state a komponens „memóriája” (pl. nyitva van-e a menü). A Context egy olyan közös memória, amit az egész alkalmazás lát (pl. ki van belépve, mi van a kosárban). |
| **Docker / docker-compose** | Dobozokba (konténerekbe) csomagolja a programokat, így bármelyik gépen ugyanúgy indulnak el egy paranccsal. |
| **Git branch / commit / merge** | A branch egy saját „párhuzamos univerzum” a kódnak, a commit egy mentési pont, a merge pedig az univerzumok összefésülése. |

---

## Project Scope (2026.09.07 – 09.13)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Webshop relációs séma megtervezése, GitHub repó és branch struktúra felállítása, README és .gitignore |
| Boti | Backend | Git környezet beállítása és első commit a közös repóba |
| Hanna | Frontend | Adatmodell ábra elkészítése és feltöltése |
| Ricsi | Frontend | Git környezet beállítása és első commit a közös repóba |

### Részletek

#### Zalán – Relációs séma, GitHub repó, README és .gitignore

**A feladat röviden:** Mielőtt bárki kódolni kezd, el kell dönteni, milyen adatokat tárol a webshop, és ezek hogyan kapcsolódnak egymáshoz. Emellett kellett egy közös GitHub repó, amibe mindenki dolgozik, egy README, ami elmondja, miről szól a projekt, és egy `.gitignore`, ami kiszűri azt, aminek nincs helye a repóban.

**Hogyan valósult meg:** A relációs séma egy ábra (`Docs/pics/Relacios_sema.png`), ami megmutatja a táblákat (felhasználók, termékek, kategóriák, rendelések…) és a köztük lévő nyilakat, vagyis az idegen kulcsokat. Ez lett később Boti `schema.sql`-jének a tervrajza. A repóban hetekre és emberekre bontott branch rendszer van (`01-zalan`, `01-boti`, `02-hanna` …), plusz egy `dev` és egy `main` ág. Mindenki a saját ágán dolgozik, a hét végén pedig minden a `dev`-be, onnan a `main`-be kerül, így senki nem írja felül véletlenül a másik munkáját.

A `.gitignore` arra kell, hogy a gépenként újratelepíthető vagy titkos dolgok ne kerüljenek fel GitHubra:

```gitignore
# Dependencies
node_modules/

# Environment variables
.env
.env.local

# Production build artifacts
dist/
build/
```

A `node_modules` több száz MB letölthető csomag (az `npm install` bárhol újrahúzza), a `.env` pedig jelszavakat tartalmaz, azoknak semmi keresnivalójuk egy nyilvános repóban.

#### Boti – Git környezet és első commit

**A feladat röviden:** Git telepítése és beállítása a saját gépen, a repó leklónozása, és egy első próba commit, hogy kiderüljön, működik-e a feltöltés.

**Hogyan valósult meg:** Boti beállította a nevét és email címét a gitben (`git config`), leklónozta a repót, és egy kis README módosítással megcsinálta az első commitját („Boti első commitja”). Ez a commit kódot még nem tartalmaz. Arra kellett, hogy kiderüljön: van jogosultsága, jó a beállítás, és tud pusholni.

```bash
git config --global user.name "Tavasz Boti"
git clone https://github.com/zazalan42/Projektmunka.git
git add README.md
git commit -m "Boti első commitja"
git push
```

#### Hanna – Adatmodell ábra

**A feladat röviden:** Egy ábra arról, hogy milyen „dolgok” (entitások) vannak a webshopban, és mi milyen tulajdonsággal rendelkezik.

**Hogyan valósult meg:** Hanna megrajzolta és feltöltötte az `adatmodell.png`-t (`Docs/pics/adatmodell.png`). Ez magasabb szintű, mint a relációs séma: nem SQL táblákban gondolkodik, hanem fogalmakban, pl. „a Felhasználó lead egy Rendelést, a Rendelésben Termékek vannak”. Az első feltöltésnél elírás volt a fájlnévben (`adatmodall.png`), ezt egy külön commit javította. Kódrészlet itt nincs, a feladat lényege maga a kép.

#### Ricsi – Git környezet és első commit

**A feladat röviden:** Ugyanaz, mint Botinál: Git beállítás, klónozás, első commit.

**Hogyan valósult meg:** Ricsi is beállította a gitet, és feltöltötte a „Ricsi első commitje” commitot. Ezzel a hét végére mind a négyen tudtunk a közös repóba dolgozni, ami az egész csapatmunka alapja.

---

## 1. hét – Alapozás és infrastruktúra (09.14 – 09.20)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Express szerver inicializálása, Docker compose és szerver bind a Tailscale hálózathoz |
| Boti | Backend | MySQL adatbázis séma (schema.sql) rendelés és kosár táblákkal, README Potion Brewery leírás |
| Hanna | Frontend | React projekt inicializálása Vite-tal, React Router alap útvonalak |
| Ricsi | Frontend | Globális CSS stílusok és változók, reszponzív oldal layout keret, README bővítése |

### Részletek

#### Zalán – Express szerver, Docker compose, Tailscale bind

**A feladat röviden:** El kellett indítani a backend „csontvázát”: egy Node.js szervert Express-szel, ami válaszol a kérésekre. Utána bedobozolni Dockerbe, és elérhetővé tenni a csapat privát Tailscale hálózatán, hogy a többiek is el tudják érni a saját gépükről.

**Hogyan valósult meg:** Az **Express** egy Node.js könyvtár, amivel pár sorban lehet webszervert írni. A `server/server.js` lett a belépési pont, ebben van egy `/api/health` „életjel” végpont is, amivel gyorsan ellenőrizhető, hogy fut-e a szerver:

```js
const app = express();
const PORT = process.env.PORT || 5000;

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Potion Brewery API sikeresen fut a Tailscale hálózaton!' });
});

// 0.0.0.0 = minden hálózati kártyán figyel, nem csak a saját gépen (localhost)
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Potion Brewery Server] Elérhető a http://0.0.0.0:${PORT} porton`);
});
```

A trükk a `'0.0.0.0'`. Ha `localhost`-ra kötnénk, csak az a gép érné el, amin fut. Így viszont a Tailscale-en (ami olyan, mint egy titkos, csak nekünk szóló VPN) a többiek is elérik a `100.x.x.x` címen.

A `docker-compose.yml` egyszerre három konténert indít: a MySQL-t, a backendet és a frontendet. Egy `docker compose up` és kész az egész webshop:

```yaml
services:
  potion_mysql:
    image: mysql:8.0
  potion_backend:
    build: ./server
    ports:
      - "5000:5000"
    depends_on:
      potion_mysql:
        condition: service_healthy   # csak akkor indul, ha az adatbázis már fut
  potion_frontend:
    build: ./client
    ports:
      - "5173:5173"
```

A dotenv betöltési sorrendjét is javítani kellett: a `.env` fájlt (jelszavak, portok) még azelőtt kell betölteni, hogy bármi más használná.

#### Boti – schema.sql (rendelés és kosár táblákkal) + README

**A feladat röviden:** A relációs séma ábrából igazi, futtatható SQL kódot kellett írni, ami létrehozza az összes táblát. Erre a hétre a kosár és a rendelés táblák is bekerültek. Mellé jött a README Potion Brewery leírása.

**Hogyan valósult meg:** A `server/db/schema.sql` `CREATE TABLE` parancsokkal hozza létre a táblákat. Egy rendelés két táblába kerül: a `rendelesek` a „fejléc” (ki, mikor, hova, mennyiért), a `rendeles_tetelek` pedig a benne lévő termékek. Azért kell kettő, mert egy rendelésben bármennyi termék lehet.

```sql
CREATE TABLE IF NOT EXISTS kosar_tetelek (
  id INT AUTO_INCREMENT PRIMARY KEY,
  felhasznalo_id INT NOT NULL,
  termek_id INT NOT NULL,
  mennyiseg INT NOT NULL DEFAULT 1,
  FOREIGN KEY (felhasznalo_id) REFERENCES felhasznalok(id) ON DELETE CASCADE,
  FOREIGN KEY (termek_id) REFERENCES termekek(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rendeles_tetelek (
  id INT AUTO_INCREMENT PRIMARY KEY,
  rendeles_id INT NOT NULL,
  termek_id INT NULL,
  darabszam INT NOT NULL,
  egysegar INT NOT NULL,
  FOREIGN KEY (rendeles_id) REFERENCES rendelesek(id) ON DELETE CASCADE
);
```

Az `ON DELETE CASCADE` azt jelenti, hogy ha törlünk egy felhasználót, a kosártételei is automatikusan törlődnek, így nem maradnak „árva” sorok. Az egysegar azért van a tételben is (és nem csak a terméknél), mert ha holnap drágul a termék, a régi rendelés ára ettől még nem változhat meg. Volt egy külön javító commit is, ami egy rosszul megadott idegen kulcsot rendbe tett.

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
| Zalán | Backend | MySQL2 connection pool (db.js), GET /api/categories végpont |
| Boti | Backend | Kategória és varázsital tesztadatok (seeds.sql), adatbázis inicializáló script (init-db.js) |
| Hanna | Frontend | Navbar komponens ikonokkal, Footer komponens linkekkel |
| Ricsi | Frontend | Oldalsó menü (Drawer) komponens, kategóriák dinamikus listázása animációval |

### Részletek

#### Zalán – MySQL2 connection pool és GET /api/categories

**A feladat röviden:** Össze kellett kötni a szervert az adatbázissal, és megírni az első valódi végpontot, ami adatbázisból ad vissza adatot: a kategóriák listáját.

**Hogyan valósult meg:** A **connection pool** olyan, mint egy taxiállomás. Nem nyitunk minden kéréshez új kapcsolatot az adatbázishoz (az lassú lenne), hanem előre tartunk pár nyitott kapcsolatot (itt max. 10-et), és mindig egy éppen szabad „taxit” használunk. A `server/db.js`:

```js
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'potion_user',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'potion_brewery',
  connectionLimit: 10
});

module.exports = pool;
```

A jelszó nincs beleírva a kódba, a `.env` fájlból jön (`process.env`). Erre utána a `routes/categories.js` épül, ez lett az első végpont:

```js
// GET /api/categories - Varázsital kategóriák listázása
router.get('/', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM kategoriak ORDER BY id ASC');
  res.json(rows);
});
```

Ha a frontend meghívja a `http://szerver:5000/api/categories` címet, egy JSON listát kap: `[{ "id": 1, "nev": "Elixírek" }, ...]`. Egy külön commitban a **CORS**-t is bekapcsoltam. Erre azért van szükség, mert a böngésző alapból nem engedi, hogy az 5173-as porton futó frontend egy másik portra (5000) küldjön kérést, a CORS-szal mondjuk meg neki, hogy ez rendben van.

#### Boti – seeds.sql és init-db.js

**A feladat röviden:** Az üres táblákba tesztadatok kellettek (kategóriák, varázsitalok, teszt felhasználók), plusz egy script, ami egy paranccsal felhúzza az egész adatbázist.

**Hogyan valósult meg:** A „seed” szó szerint magot jelent. Ezek a kezdő adatok, amikből a webshop kinő. A `server/db/seeds.sql` `INSERT` parancsokkal tölti fel a táblákat:

```sql
INSERT INTO kategoriak (id, nev, leiras) VALUES
(1, 'Elixírek', 'Hosszan tartó hatású mágikus koncentrátumok és főzetek'),
(2, 'Varázsitalok', 'Azonnali hatású életerő, mana és állóképesség töltő italok'),
(3, 'Olajak', 'Fegyverekre és vértekre kenhető elemi és védelmező kenőcsök'),
(4, 'Minden Egyéb', 'Alkímiai alapanyagok, különleges kristályok és bájitalos üvegcsék')
ON DUPLICATE KEY UPDATE nev=VALUES(nev), leiras=VALUES(leiras);
```

Az `ON DUPLICATE KEY UPDATE` miatt a script többször is lefuttatható: ha a sor már létezik, csak frissíti, és nem dob hibát. Az árak ezüstben vannak (1 arany = 10 ezüst), a teszt felhasználók jelszava pedig már bcrypt hash-ként van eltárolva.

Az `init-db.js` beolvassa a két SQL fájlt, és sorban lefuttatja őket (`npm run init-db`):

```js
const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
await connection.query(schemaSql);

const seedsSql = fs.readFileSync(path.join(__dirname, 'seeds.sql'), 'utf-8');
await connection.query(seedsSql);
```

A `multipleStatements: true` beállítás kell ahhoz, hogy egy fájlban több SQL parancs is lehessen. (Easter egg a fájlban: „04:20-kor készült csütörtök hajnalban!”)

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
| Zalán | Backend | POST /api/auth/register (bcrypt jelszó hash) és POST /api/auth/login végpontok validációval |
| Boti | Backend | Felhasználói lekérdezések, egyedi email ellenőrzés, jogosultság-ellenőrző segédfüggvény |
| Hanna | Frontend | Belépés felugró ablak (LoginModal), AuthContext a bejelentkezett felhasználóhoz |
| Ricsi | Frontend | Regisztrációs űrlap mezővalidációval, profil lenyíló menü |

### Részletek

#### Zalán – Regisztráció és belépés végpontok

**A feladat röviden:** Két végpont kellett: az egyik új felhasználót hoz létre, a másik ellenőrzi az email + jelszó párost, és ha stimmel, ad egy belépő tokent.

**Hogyan valósult meg:** A `server/routes/auth.js`-ben a regisztráció először ellenőrzi az adatokat (validáció), utána **hash-eli a jelszót** a bcrypttel. Ez azt jelenti, hogy a jelszót nem tároljuk el, csak egy belőle kevert, visszafejthetetlen karaktersort. Ha valaki ellopná az adatbázist, a jelszavakat akkor se látná.

```js
router.post('/register', async (req, res) => {
  // ... név, email, jelszó ellenőrzése ...
  const existing = await findUserByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'Ezzel az email címmel már regisztráltak!' });
  }
  const jelszoHash = await bcrypt.hash(jelszo, 10);
  const userId = await createUser(nev, email.toLowerCase(), jelszoHash, telefon || null, 'felhasznalo');
  res.status(201).json({ message: 'Sikeres regisztráció!', userId });
});
```

A szerepkör fixen `'felhasznalo'`, hiába küldené valaki a kérésben, hogy `"szerepkor": "admin"`. Belépésnél a `bcrypt.compare` újra lehash-eli a beírt jelszót, és összeveti a tárolttal. Ha egyezik, a szerver ad egy **JWT tokent**:

```js
const isMatch = await bcrypt.compare(jelszo, user.jelszo_hash);
if (!user || !isMatch) {
  return res.status(401).json({ error: 'Hibás email cím vagy jelszó!' });
}
const token = signToken({ id: user.id, nev: user.nev, email: user.email, szerepkor: user.szerepkor });
res.json({ message: 'Sikeres bejelentkezés!', token, user: payload });
```

A hibaüzenet szándékosan nem mondja meg, hogy az email vagy a jelszó volt rossz, mert különben egy támadó ki tudná puhatolni, milyen email címek vannak regisztrálva. A számok a válaszban HTTP státuszkódok: 201 = létrejött, 400 = hibás kérés, 401 = nem vagy beléptetve, 409 = ütközés (már létezik).

#### Boti – Felhasználói lekérdezések, egyedi email, jogosultság-ellenőrző

**A feladat röviden:** Az adatbázis-oldali függvények a felhasználókhoz (keresés email és id alapján, új felhasználó mentése), plusz egy segédfüggvény, ami a védett végpontoknál ellenőrzi a tokent.

**Hogyan valósult meg:** A `server/db/users.js` tartalmazza a felhasználós SQL lekérdezéseket. A `?` a lekérdezésben egy helyőrző: az értéket nem fűzzük bele a szövegbe, hanem külön adjuk át. Ez véd az **SQL injection** ellen, vagyis az ellen, hogy valaki SQL kódot írjon az email mezőbe, és az lefusson.

```js
async function findUserByEmail(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const [rows] = await pool.query('SELECT * FROM felhasznalok WHERE LOWER(email) = ?', [cleanEmail]);
  return rows[0] || null;
}
```

Az egyedi emailt két szinten őrizzük: az adatbázisban az `email` oszlop `UNIQUE`, a kódban pedig regisztráció előtt megnézzük, létezik-e már. A felhasználói szerepköröket (`admin` vagy `felhasznalo`) egy `ENUM` oszlop tárolja, ami csak ezt a két értéket engedi.

A jogosultság-ellenőrző egy **middleware** (`server/middleware/auth.js`). Kiveszi a kérés fejlécéből a tokent, ellenőrzi, és ha minden oké, a `req.user`-be beteszi, hogy ki küldte a kérést:

```js
function authenticateToken(req, res, next) {
  const token = getBearerToken(req);   // "Authorization: Bearer <token>" fejlécből
  if (!token) {
    return res.status(401).json({ error: 'Nincs hozzáférési token mellékelve' });
  }
  try {
    req.user = verifyToken(token);
    next();   // mehet tovább a végponthoz
  } catch (err) {
    return res.status(401).json({ error: 'Érvénytelen vagy lejárt token' });
  }
}
```

Ezt bármelyik végpont elé be lehet tenni, pl. `router.get('/me', authenticateToken, ...)`, és onnantól csak beléptetett felhasználó éri el.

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
| Zalán | Backend | GET /api/products szűréssel, GET /api/search keresési végpont |
| Boti | Backend | Termékek és képek JOIN lekérdezése, LIKE kereső query névre és hatásra |
| Hanna | Frontend | Főoldali akció banner és kiemelt ajánlatok, kereső modal ablak |
| Ricsi | Frontend | Blog és ajánlott termékek kártyák a főoldalon, élő keresési találatok |

### Részletek

#### Zalán – GET /api/products szűréssel, GET /api/search

**A feladat röviden:** Két végpont: az egyik visszaadja a termékeket (opcionálisan csak egy kategóriából), a másik keres a termékek között.

**Hogyan valósult meg:** A szűrés egy **query paraméterrel** megy, vagyis az URL végére írt `?category=2` résszel. Ha ott van, csak az adott kategória jön vissza, ha nincs, minden (`server/routes/products.js`):

```js
// GET /api/products  vagy  GET /api/products?category=2
router.get('/', async (req, res) => {
  const categoryId = req.query.category ? parseId(req.query.category) : null;
  const products = await getAllProducts(categoryId);
  res.json(products);
});
```

A kereső végpont (`server/routes/search.js`) a `?q=` paramétert várja, pl. `/api/search?q=mana`. Ha üres a keresés, üres listát ad vissza, és meg sem kérdezi az adatbázist:

```js
router.get('/', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  if (!q) return res.json({ products: [], blogs: [] });

  const products = await searchProducts(q);
  res.json({ products, blogs: [] });
});
```

A `.slice(0, 100)` levágja a túl hosszú keresést, hogy senki ne küldhessen 10 MB-os keresőszöveget. (A `blogs` rész a 9. héten telt meg tartalommal.)

#### Boti – Termékek + képek JOIN, LIKE kereső

**A feladat röviden:** Azok az SQL lekérdezések, amik a termékek mellé a kategória nevét és a képét is visszaadják, plusz a kereső lekérdezés, ami a névben és a leírásban (a „hatásban”) keres.

**Hogyan valósult meg:** A termék, a kategória és a kép három külön táblában van. A **JOIN** összefésüli őket, így egy lekérdezéssel megvan minden, ami egy termékkártyához kell (`server/db/products.js`):

```sql
SELECT t.id, t.nev, t.leiras, t.ar, t.keszlet_db,
       k.nev AS kategoria_nev,
       COALESCE(MIN(tk.kep_url), '') AS kep_url
FROM termekek t
LEFT JOIN kategoriak k ON t.kategoria_id = k.id
LEFT JOIN termekkepek tk ON t.id = tk.termek_id
WHERE t.aktiv = 1
GROUP BY t.id
```

A `LEFT JOIN` azért kell, hogy a kép nélküli termék is megjelenjen (sima `JOIN`-nál kimaradna). A `COALESCE(..., '')` pedig azt mondja: „ha nincs kép, legyen üres szöveg, ne `NULL`”.

A kereső a `LIKE`-ot használja. A `%mana%` minta azt jelenti, hogy „bármi, aztán mana, aztán bármi”, vagyis minden, amiben benne van a „mana” szó:

```js
const pattern = '%' + String(searchTerm || '').replace(/[\\%_]/g, '\\$&') + '%';
// ... WHERE t.aktiv = 1 AND (t.nev LIKE ? OR t.leiras LIKE ?) LIMIT 10
```

A `replace` rész kiszedi a keresőszövegből a `%` és `_` jeleket (ezek a LIKE-ban „joker” karakterek), hogy ha valaki `%`-ot ír be, ne az összes termék jöjjön vissza. A `LIMIT 10` max. 10 találatot ad.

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
| Zalán | Backend | Kosár API végpontok (GET, POST, DELETE /api/cart), pénznem konverzió aranyra és ezüstre |
| Boti | Backend | Kosár tétel műveletek (darabszám, törlés), ár és készlet ellenőrzés a szerveren |
| Hanna | Frontend | Becsúszó kosár Drawer, CartContext és kosár számláló jelvény |
| Ricsi | Frontend | Kosár tételek darabszámmal és törlés gombbal, fantasy valuta kijelzés |

### Részletek

#### Zalán – Kosár API végpontok, pénznem konverzió

**A feladat röviden:** Végpontok a kosárhoz: kosár lekérése, termék berakása, tétel törlése. Ez a kosár CRUD-ja. Plusz egy függvény, ami az ezüstben tárolt árat „X arany Y ezüst” formára váltja.

**Hogyan valósult meg:** A `server/routes/cart.js` egy klasszikus **CRUD** készlet: GET = olvasás (Read), POST = hozzáadás (Create), PUT = darabszám módosítás (Update), DELETE = törlés (Delete). Mivel a kosár személyes, a legelején egy sorral az összes kosár végpont elé betettem a token ellenőrzést:

```js
// Minden kosár végpont bejelentkezést igényel
router.use(authenticateToken);

router.get('/', async (req, res) => {
  const items = await getCartByUserId(req.user.id);   // mindig a SAJÁT kosarat adja
  res.json(items);
});

router.post('/', async (req, res) => {
  const termekId = parseId(req.body?.termekId);
  const mennyiseg = parseIntInRange(req.body?.mennyiseg ?? 1, 1, MAX_MENNYISEG);
  const cartId = await addToCartDB(req.user.id, termekId, mennyiseg);
  res.status(201).json({ message: 'Termék kosárba téve!', cartId });
});

router.delete('/:id', async (req, res) => { /* tétel törlése */ });
```

A `req.user.id` a tokenből jön, nem a kérésből, így senki nem tudja más kosarát megnézni vagy módosítani.

A pénznem konverzió (`server/utils/currency.js`) egyszerű matek: 1 arany = 10 ezüst, tehát elosztunk 10-zel, a maradék az ezüst:

```js
function convertSilverToGoldAndSilver(silverTotal) {
  const total = parseInt(silverTotal, 10) || 0;
  const gold = Math.floor(total / 10);   // 312 / 10 = 31 (lefelé kerekítve)
  const silver = total % 10;             // 312 maradéka 10-zel = 2
  // -> "31 arany 2 ezüst"
}
```

#### Boti – Kosár tétel műveletek, ár és készlet ellenőrzés

**A feladat röviden:** Az adatbázis műveletek a kosárhoz (berakás, darabszám módosítás, törlés), és annak biztosítása, hogy ne lehessen többet a kosárba tenni, mint amennyi raktáron van.

**Hogyan valósult meg:** A `server/db/cart.js` `addToCartDB` függvénye először megnézi, létezik-e és aktív-e a termék, utána hogy van-e már ilyen a kosárban. Ha van, nem csinál új sort, csak megnöveli a darabszámot. Közben mindig ellenőrzi a készletet:

```js
const [products] = await pool.query('SELECT ar, keszlet_db, aktiv FROM termekek WHERE id = ?', [termekId]);
if (products.length === 0 || products[0].aktiv === 0) {
  throw userError('A termék jelenleg nem elérhető!', 404);
}

const jelenlegiMennyiseg = existing.length > 0 ? existing[0].mennyiseg : 0;
const ujMennyiseg = jelenlegiMennyiseg + mennyiseg;

if (ujMennyiseg > product.keszlet_db) {
  throw userError(`Sajnos nincs ennyi készleten! Maximum elérhető: ${product.keszlet_db} db`, 409);
}
```

Azért kell ezt a szerveren is megcsinálni (nem elég a frontenden letiltani a + gombot), mert a böngészőben bármit át lehet írni, a szerver viszont az egyetlen, akiben megbízhatunk. A törlés és a módosítás SQL-jében mindig benne van a `felhasznalo_id = ?` feltétel is, így csak a saját kosártételedet tudod piszkálni:

```sql
DELETE FROM kosar_tetelek WHERE id = ? AND felhasznalo_id = ?
```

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
| Zalán | Backend | POST /api/orders rendelés leadás, GET /api/orders/my-orders saját rendelések |
| Boti | Backend | Tranzakciókezelés a rendelés és tételeinek mentésére, rendelési tételek lekérdezése |
| Hanna | Frontend | Pénztár (Checkout) űrlap szállítási adatokkal, rendelés sikeres oldal |
| Ricsi | Frontend | Rendelés összegző nézet, saját rendelések nézet a profilban |

### Részletek

#### Zalán – POST /api/orders és GET /api/orders/my-orders

**A feladat röviden:** Egy végpont, ami fogadja a leadott rendelést, és egy másik, ami visszaadja a bejelentkezett felhasználó korábbi rendeléseit.

**Hogyan valósult meg:** A rendelés leadás (`server/routes/orders.js`) vendégként is működik, ezért itt nem a szigorú `authenticateToken` van, hanem egy `optionalAuthenticateToken`: ha van token, megjegyzi, ki rendelt, ha nincs, vendég rendelésként menti. A végpont ellenőrzi a szállítási címet és a tételeket, aztán átadja Boti tranzakciós függvényének:

```js
router.post('/', optionalAuthenticateToken, async (req, res) => {
  const szallitasiCim = cleanString(body.szallitasiCim, 500);
  const items = normalizeOrderItems(body.items);
  if (!szallitasiCim || !items) {
    return res.status(400).json({ error: 'Szállítási cím és legalább egy tétel megadása szükséges!' });
  }

  const userId = req.user ? req.user.id : null;   // null = vendég
  const { orderId, vegosszeg } = await createOrderTransaction(userId, szallitasiCim, ...);
  res.status(201).json({ message: 'Rendelés sikeresen rögzítve!', orderId, vegosszeg });
});
```

A saját rendelések végpontja már védett, hiszen csak a saját rendeléseidet láthatod:

```js
router.get('/my-orders', authenticateToken, async (req, res) => {
  const orders = await getOrdersByUserId(req.user.id);
  res.json(orders);
});
```

#### Boti – Tranzakciókezelés, rendelési tételek lekérdezése

**A feladat röviden:** A rendelés mentése több lépésből áll (fejléc, tételek, készlet levonás, kosár ürítés). Gondoskodni kellett róla, hogy ezek vagy mind sikerüljenek, vagy egyik se. Plusz egy lekérdezés, ami a profilhoz a rendelések tételeit is visszaadja.

**Hogyan valósult meg:** Ez a **tranzakció**. Képzeld el, hogy a rendelés fejléce már elmentődött, de a tételeknél elszáll a szerver: lenne egy rendelés, amiben semmi nincs. A tranzakció ezt megakadályozza: `beginTransaction` után minden „ideiglenes”, és csak a `commit`-nál válik véglegessé. Ha bármi hiba van, a `rollback` mindent visszacsinál (`server/db/orders.js`):

```js
const connection = await pool.getConnection();
try {
  await connection.beginTransaction();

  // 1. rendelés fejléce
  const [orderResult] = await connection.query('INSERT INTO rendelesek (...) VALUES (...)', [...]);
  // 2. tételek + készlet levonása
  for (const t of tetelek) {
    await connection.query('INSERT INTO rendeles_tetelek (...) VALUES (?, ?, ?, ?, ?)', [...]);
    await connection.query('UPDATE termekek SET keszlet_db = keszlet_db - ? WHERE id = ?', [t.darabszam, t.termek_id]);
  }
  // 3. kosár ürítése
  await connection.query('DELETE FROM kosar_tetelek WHERE felhasznalo_id = ?', [userId]);

  await connection.commit();     // minden oké, véglegesítés
} catch (txErr) {
  await connection.rollback();   // valami elszállt, mindent visszacsinálunk
  throw txErr;
} finally {
  connection.release();          // a "taxi" visszamegy az állomásra
}
```

A profilhoz kellő lekérdezés minden rendeléshez hozzáteszi a tételeit is, a termék nevével együtt (JOIN a `termekek` táblával):

```sql
SELECT rt.id, rt.termek_id, rt.darabszam, rt.egysegar, t.nev
FROM rendeles_tetelek rt
LEFT JOIN termekek t ON rt.termek_id = t.id
WHERE rt.rendeles_id = ?
```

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
| Zalán | Backend | Admin jogosultság middleware (requireAdmin), admin rendelés lekérdező és státuszváltó végpontok |
| Boti | Backend | Termék CRUD API végpontok, rendelés státuszváltó query készletkezeléssel |
| Hanna | Frontend | Védett AdminLayout navigációval, új varázsital űrlap, frontend újratervezés |
| Ricsi | Frontend | Admin terméklista ár- és készletmódosítással, rendeléskezelő felület |

### Részletek

#### Zalán – requireAdmin middleware, admin rendelés végpontok

**A feladat röviden:** Egy „portás”, ami csak adminokat enged be bizonyos végpontokhoz, plusz két admin végpont: az összes rendelés listázása és egy rendelés státuszának átállítása.

**Hogyan valósult meg:** A `requireAdmin` (`server/middleware/adminAuth.js`) az `authenticateToken` után fut. Az már tudja, ki vagy, ez pedig megnézi, hogy admin vagy-e. A szerepkört nem a tokenből, hanem friss adatbázis lekérdezésből veszi: a token 7 napig érvényes, és ha közben valakit visszaminősítenek, a régi tokenje ne adjon neki admin jogot.

```js
async function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Bejelentkezés szükséges!' });
  }
  const user = await findUserById(req.user.id);
  if (!user || user.szerepkor !== 'admin') {
    return res.status(403).json({
      error: 'Hozzáférés megtagadva! Ehhez a művelethez Alkimista Mester (Admin) rang szükséges.'
    });
  }
  next();
}
```

A 401 azt jelenti, hogy „nem tudom, ki vagy”, a 403 azt, hogy „tudom, ki vagy, de neked ehhez nincs jogod”. Az admin útvonalaknál (`server/routes/admin.js`) egy sorral az összes végpont elé be van téve a két portás:

```js
router.use(authenticateToken, requireAdmin);

router.get('/orders', async (req, res) => {
  res.json(await getAllOrdersAdmin());
});

router.put('/orders/:id/status', async (req, res) => {
  const saved = await updateOrderStatus(orderId, req.body.statusz);
  res.json({ message: `Rendelés #${orderId} státusza sikeresen módosítva: ${saved}` });
});
```

#### Boti – Termék CRUD végpontok, státuszváltó query készletkezeléssel

**A feladat röviden:** Az adminnak tudnia kell terméket felvenni, módosítani és törölni (ez a termékek CRUD-ja). Mellé egy státuszváltó lekérdezés, ami rendelés törlésekor visszateszi a termékeket a készletbe.

**Hogyan valósult meg:** A **CRUD** itt szó szerint látszik a `server/routes/products.js`-ben, a négy betű négy végpont:

| Betű | Művelet | Végpont |
|---|---|---|
| **C**reate | új termék | `POST /api/products` |
| **R**ead | termékek lekérése | `GET /api/products`, `GET /api/products/:id` |
| **U**pdate | módosítás | `PUT /api/products/:id` |
| **D**elete | törlés | `DELETE /api/products/:id` |

Az írós végpontok mind admin védelem mögött vannak:

```js
router.post('/', authenticateToken, requireAdmin, async (req, res) => { /* új termék */ });
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => { /* módosítás */ });
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const talalt = await deactivateProduct(id);
  res.json({ message: 'Termék sikeresen inaktiválva!' });
});
```

A törlés valójában **soft delete** („puha törlés”): a terméket nem töröljük ki, csak `aktiv = 0`-ra állítjuk. Így a régi rendelésekben továbbra is megvan, mit vett valaki, a boltban viszont már nem látszik:

```sql
UPDATE termekek SET aktiv = 0 WHERE id = ?
```

A módosításnál a `COALESCE(?, nev)` trükk azt jelenti, hogy „ha nem küldtél új nevet, maradjon a régi”, így elég csak az árat elküldeni, ha csak azt akarod átírni.

A státuszváltó (`updateOrderStatus` a `server/db/orders.js`-ben) is tranzakcióban fut. Ha egy rendelést „Törölve” státuszra állítanak, a tételek mennyisége visszakerül a raktárba:

```sql
UPDATE termekek t
JOIN rendeles_tetelek rt ON rt.termek_id = t.id
SET t.keszlet_db = t.keszlet_db + rt.darabszam
WHERE rt.rendeles_id = ?
```

Ha egy törölt rendelést visszaállítanak, a készletet újra levonja, de csak ha van elég. Ismeretlen státuszt (pl. „Elrabolták a sárkányok”) nem fogad el, csak a listában szereplőket.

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
| Zalán | Backend | Bankkártyás fizetés Stripe Checkouttal és fizetés ellenőrzéssel |
| Boti | Backend | Fizetési segédfüggvények és tesztek, csak Stripe teszt kulcs engedélyezése, egységes hibaüzenetek |
| Hanna | Frontend | UI frissítés: futó sáv, új menü, Blog/Kapcsolat/Hamarosan oldalak, új színvilág |
| Ricsi | Frontend | Fizetési mód választás a pénztárban, profil ablak bezáró gomb |

### Részletek

#### Zalán – Bankkártyás fizetés Stripe Checkouttal

**A feladat röviden:** Az utánvét mellé bankkártyás fizetés kellett. Ezt a **Stripe** intézi, egy fizetési szolgáltató. Mi soha nem látjuk a kártyaadatokat, a vásárló a Stripe saját fizetőoldalán fizet, utána visszaküldik hozzánk.

**Hogyan valósult meg:** A folyamat három lépés. **1.** Leadod a rendelést bankkártyával. **2.** A szerver a Stripe-nál létrehoz egy fizetési munkamenetet (*Checkout Session*), és visszaadja a Stripe fizetőoldal címét, ahová a böngésző átirányít. **3.** Fizetés után a Stripe visszaküld a `/rendeles-sikeres` oldalra, ami megkéri a szervert, hogy ellenőrizze a fizetést. A 2. lépés (`server/routes/orders.js`):

```js
const session = await stripe.checkout.sessions.create({
  mode: 'payment',
  line_items: buildStripeLineItems(tetelek),
  success_url: `${clientUrl}/rendeles-sikeres?order=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
  cancel_url: `${clientUrl}/checkout`,
  metadata: { order_id: String(orderId) },
});
await setStripeSession(orderId, session.id);
return res.status(201).json({ orderId, vegosszeg, checkoutUrl: session.url });
```

A 3. lépés, az ellenőrzés a lényeg. Nem hihetjük el vakon, hogy „sikeres” oldalra érkezett valaki, hiszen azt az URL-t bárki beírhatja. Ezért a szerver magától a Stripe-tól kérdezi meg, ki van-e fizetve:

```js
router.post('/:id/confirm-payment', optionalAuthenticateToken, async (req, res) => {
  const order = await getOrderById(orderId);
  if (sessionId !== order.stripe_session_id) {
    return res.status(400).json({ error: 'Érvénytelen fizetési azonosító.' });
  }
  const session = await getStripe().checkout.sessions.retrieve(sessionId);
  if (!isSessionPaidForOrder(session, orderId)) {
    return res.status(400).json({ error: 'A fizetés még nem érkezett meg.' });
  }
  await markOrderPaid(orderId);
  res.json({ message: 'A fizetés sikeres.', orderId });
});
```

Ha a Stripe munkamenet létrehozása nem sikerül, a rendelést töröljük, így a készlet is visszakerül, és nem marad fizetetlen „szellem” rendelés. Az adatbázisba ehhez új oszlopok kerültek (`fizetesi_mod`, `fizetes_statusz`, `stripe_session_id`), egy migrációs fájllal (`migrations/001-payment.sql`).

#### Boti – Fizetési segédfüggvények + tesztek, csak teszt kulcs, egységes hibaüzenetek

**A feladat röviden:** Kis segédfüggvények a fizetéshez (átváltás forintra, Stripe tétellista, fizetés ellenőrzése) automatikus tesztekkel. Egy védelem, ami csak Stripe *teszt* kulccsal enged fizetni. És egy egységes, vicces hibaüzenet formátum.

**Hogyan valósult meg:** A segédfüggvények a `server/utils/payment.js`-ben vannak. Az ezüstöt forintra kell váltani (1 ezüst = 10 Ft), és a Stripe a forintot a legkisebb egységben várja (×100):

```js
function ezustToHufMinor(ezust) {
  return ezust * 10 * 100;
}

// Védelem: éles kulccsal valódi pénz mozogna, ezt nem engedjük
function isTestKey(key) {
  return typeof key === 'string' && (key.startsWith('sk_test_') || key.startsWith('rk_test_'));
}
```

A **teszt** (`server/utils/payment.test.js`) egy kis program, ami lefuttatja a függvényt egy ismert bemenettel, és megnézi, hogy a várt eredmény jön-e ki. Ha valaki később elrontja a függvényt, a teszt azonnal piros lesz:

```js
test('312 ezüst 312000 minor egység (1 ezüst = 10 Ft)', () => {
  assert.strictEqual(ezustToHufMinor(312), 312000);
});

test('csak teszt kulcs fogadható el', () => {
  assert.strictEqual(isTestKey('sk_test_abc'), true);
  assert.strictEqual(isTestKey('sk_live_abc'), false);
});
```

Futtatás: `npm test` a `server` mappában. Az egységes hibaüzenetek a `client/src/utils/errors.js`-ben vannak. Minden hiba elé egy D&D-s „Nat 1-et dobtál!” kerül (a natural 1 a kockadobás legrosszabb eredménye):

```js
export function natEgy(uzenet, lang = 'hu') {
  const elotag = lang === 'en' ? 'You rolled a natural 1!' : 'Nat 1-et dobtál!';
  return `${elotag} – ${uzenet}`;
}
// -> "Nat 1-et dobtál! – Nincs elég készlet: Mana Elixír"
```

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
| Zalán | Backend | Blog API, képfeltöltés tartalom alapú típusellenőrzéssel |
| Boti | Backend | Blog adatbázis tábla, SQL modul és mintabejegyzések |
| Hanna | Frontend | Blog oldal Markdown megjelenítéssel, blog találatok a keresőben |
| Ricsi | Frontend | Admin blog szerkesztő Markdownnal, képfeltöltéssel és élő előnézettel |

### Részletek

#### Zalán – Blog API, képfeltöltés tartalom alapú ellenőrzéssel

**A feladat röviden:** Végpontok a bloghoz: publikus olvasás mindenkinek, létrehozás/szerkesztés/törlés (a blog CRUD-ja) csak adminnak. Plusz képfeltöltés, ami tényleg csak képet enged feltölteni.

**Hogyan valósult meg:** A publikus rész (`server/routes/blog.js`) két végpont: a közzétett cikkek listája, és egy cikk a **slug** alapján. A slug a cím URL-barát változata, pl. „Hogyan főzzünk manaitalt?” → `hogyan-fozzunk-manaitalt`, így a link olvasható (`/blog/hogyan-fozzunk-manaitalt`), nem csak egy szám.

```js
router.get('/', async (req, res) => res.json(await listPublished()));
router.get('/:slug', async (req, res) => {
  const post = await getPublishedBySlug(req.params.slug);
  if (!post) return res.status(404).json({ error: 'A bejegyzés nem található.' });
  res.json(post);
});
```

Az admin rész (`server/routes/admin.js`) a teljes CRUD: `GET /api/admin/blog` (piszkozatokkal együtt), `POST` (új), `PUT /:id` (módosítás), `DELETE /:id` (törlés), plusz a feltöltés. A képfeltöltésnél nem elég a fájl nevét vagy a böngésző által küldött típust nézni, hiszen bárki átnevezheti a `virus.exe`-t `cica.png`-re. Ezért a szerver a fájl **első bájtjait** (a „magic number”-t) is megnézi, mert minden képformátum egy fix bájtsorral kezdődik (`server/utils/blog.js`):

```js
function detectImageType(buffer) {
  // A PNG fájlok mindig ezzel a 8 bájttal kezdődnek
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  // JPG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  // GIF: "GIF87a" vagy "GIF89a"
  const gifFejlec = buffer.toString('latin1', 0, 6);
  if (gifFejlec === 'GIF87a' || gifFejlec === 'GIF89a') return 'gif';
  // ... WEBP ...
  return null;   // nem kép -> elutasítjuk
}
```

A fájlnevet is a szerver generálja (időbélyeg + véletlen karakterek), a feltöltő által adott névvel semmit nem csinálunk. A max. méret 5 MB. Az `/uploads` mappa kiszolgálásakor egy `X-Content-Type-Options: nosniff` fejlécet is küldünk, ez megtiltja a böngészőnek, hogy „kitalálja” a fájl típusát, így egy képnek álcázott HTML se tud lefutni.

#### Boti – Blog tábla, SQL modul, mintabejegyzések

**A feladat röviden:** Egy új adatbázis tábla a blogbejegyzéseknek, a hozzá tartozó lekérdezések, és pár kész mintacikk, hogy ne üres bloggal induljunk.

**Hogyan valósult meg:** Az új tábla (`migrations/002-blog.sql`, és a `schema.sql`-be is bekerült):

```sql
CREATE TABLE IF NOT EXISTS blog_bejegyzesek (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cim VARCHAR(150) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  kivonat VARCHAR(300) NOT NULL DEFAULT '',
  tartalom MEDIUMTEXT NOT NULL,
  boritokep_url VARCHAR(500) NULL,
  szerzo_id INT NULL,
  statusz VARCHAR(20) NOT NULL DEFAULT 'piszkozat',   -- 'piszkozat' vagy 'kozzetett'
  kozzetetel_ideje TIMESTAMP NULL,
  FOREIGN KEY (szerzo_id) REFERENCES felhasznalok(id) ON DELETE SET NULL
);
```

A **migráció** egy olyan SQL fájl, ami egy már létező adatbázist hoz naprakész állapotba, így nem kell mindenkinek törölnie és újra felhúznia a sajátját. A `statusz` alapból `piszkozat`, így véletlenül semmi nem kerül ki nyilvánosan. Az `ON DELETE SET NULL` miatt, ha törlik a szerzőt, a cikk megmarad, csak szerző nélkül.

Az SQL modul (`server/db/blog.js`) adja a lekérdezéseket. A publikus lista csak a közzétetteket mutatja, és JOIN-nal mellé teszi a szerző nevét is:

```sql
SELECT b.id, b.cim, b.slug, b.kivonat, b.boritokep_url, f.nev AS szerzo_nev, b.kozzetetel_ideje
FROM blog_bejegyzesek b
LEFT JOIN felhasznalok f ON b.szerzo_id = f.id
WHERE b.statusz = 'kozzetett'
ORDER BY b.kozzetetel_ideje DESC
```

Ha két cikknek ugyanaz lenne a címe, a slug végére `-2`, `-3` kerül, hogy egyedi maradjon. A mintabejegyzések (`server/db/blog-seed-posts.js`) hosszú, Markdown formátumú fantasy cikkek (pl. „A manafőzet mestersége: teljes útmutató teliholdkor”), a `npm run seed-blog` tölti be őket. Egy javító commit gondoskodott róla, hogy a cikkek csak olyan termékeket említsenek, amik tényleg léteznek a boltban.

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
| Zalán | Backend | Backend tesztek futtatása, hibajavítás, deployment előkészítése |
| Boti | Backend | Adatbázis ellenőrzése valódi termékadatokkal, seed adatok véglegesítése |
| Hanna | Frontend | Potion főző felület, új belépés/regisztráció, sötét mód és angol fordítás |
| Ricsi | Frontend | Reszponzív és mobil nézet tesztelése, felületi hibák javítása |

### Részletek

#### Zalán – Backend tesztek, hibajavítás, deployment előkészítése

**A feladat röviden:** Az utolsó hét a „takarítás”: tesztek írása és futtatása, a talált hibák és biztonsági rések javítása, és felkészülés arra, hogy a projekt egy szerveren is elinduljon.

**Hogyan valósult meg:** A backendnek most 43 automatikus tesztje van (fizetés, blog, ár- és bemenet-ellenőrzés, próbálkozás-számláló), és mind átmegy (`npm test` → `# pass 43`, `# fail 0`). A javítások közül a legfontosabbak:

**1. Bemenet ellenőrzés mindenhol.** Egy közös `server/utils/validate.js` lett, amit minden végpont használ. Pl. a `parseIntInRange` csak tényleges egész számot fogad el, a `"3abc"`, `"1.5"` vagy negatív számok nem mennek át:

```js
function parseIntInRange(ertek, min, max) {
  let szam;
  if (typeof ertek === 'number') szam = ertek;
  else if (typeof ertek === 'string' && /^-?\d+$/.test(ertek.trim())) szam = Number(ertek.trim());
  else return null;
  if (!Number.isSafeInteger(szam) || szam < min || szam > max) return null;
  return szam;
}
```

**2. Jelszó-találgatás elleni védelem** (*rate limiting*, `server/utils/rateLimit.js`). Egy IP + email párosnak 15 percen belül max. 10 rossz próbálkozás jár, utána a szerver egy ideig 429-es hibával („túl sok kérés”) válaszol:

```js
const loginLimiter = createRateLimiter({ max: 10, ablakMs: 15 * 60 * 1000 });

if (loginLimiter.isBlocked(kulcs)) {
  return res.status(429).json({ error: 'Túl sok sikertelen próbálkozás, próbáld újra később!' });
}
```

**3. Szerveroldali árazás.** A rendelésnél a kliens csak a termék azonosítóját és a darabszámot küldi, az árat a szerver mindig az adatbázisból veszi. Különben valaki a böngészőben átírhatná az árat 1 ezüstre. A termékeket a rendelés alatt zároljuk (`SELECT ... FOR UPDATE`), így két egyszerre érkező rendelés sem tudja eladni ugyanazt az utolsó üveget. Az egyedi főzetek árát is a szerver számolja a hozzávalókból (`server/utils/potionPricing.js`):

```js
function priceCustomPotion(osszetevok) {
  if (!Array.isArray(osszetevok) || osszetevok.length === 0 || osszetevok.length > MAX_HOZZAVALO) return null;
  let ar = FOZESI_DIJ;   // 20 ezüst főzési díj
  for (const id of osszetevok) {
    if (!Object.hasOwn(HOZZAVALO_ARAK, id)) return null;   // ismeretlen hozzávaló -> elutasítva
    ar += HOZZAVALO_ARAK[id];
  }
  return ar;
}
```

**4. Biztonsági fejlécek és CORS szigorítás** a `server.js`-ben: a szerver nem árulja el, hogy Express fut (`x-powered-by` kikapcsolva), az oldalt nem lehet más oldalba ágyazni (`X-Frame-Options: DENY`), és csak a saját kliensünk címéről jöhetnek kérések. Van egy központi hibakezelő is, ami hibánál nem küldi vissza a belső hibaüzenetet a felhasználónak.

A **deployment** előkészítéséhez a `docker-compose.yml` kapott egy *healthcheck*-et (a backend csak akkor indul, ha a MySQL már tényleg válaszol), és a jelszavak kötelezően a `.env`-ből jönnek. Ha valamelyik hiányzik, a compose el sem indul:

```yaml
MYSQL_PASSWORD: ${POTION_DB_PASSWORD:?Állítsd be a .env fájlban}
```

Mellé lett egy `.env.example` mintafájl kitalált értékekkel, és a `Docs/text/deployment.md` leírás arról, hogyan kell élesíteni.

#### Boti – Valódi termékadatok, seed adatok véglegesítése

**A feladat röviden:** Végigellenőrizni, hogy az adatbázisban rendes, „bolti minőségű” termékadatok vannak-e, és véglegesíteni a kezdő adatokat, hogy bármikor újra be lehessen tölteni őket.

**Hogyan valósult meg:** A 15 varázsital és a 4 kategória egy helyre, a `server/db/seed-products-data.js`-be került, mindegyik részletes, kidolgozott leírással, árral és készlettel:

```js
const SEED_PRODUCTS = [
  {
    id: 1,
    nev: 'Kisebb Gyógyító Főzet',
    leiras: 'Azonnal visszaállít 50 életerőt a fáradt kalandorok számára. Édes erdei szeder és friss hegyi harmat ízű...',
    // ar, keszlet_db, kategoria_id ...
  },
  // ... összesen 15 termék
];
```

A `seed-products.js` ezt tölti be (`npm run seed`, vagy az admin felületen egy gombbal). A már meglévő termékeket frissíti, a kézzel felvetteket nem bántja (`ON DUPLICATE KEY UPDATE`):

```js
for (const prod of SEED_PRODUCTS) {
  await pool.query(
    `INSERT INTO termekek (id, nev, leiras, ar, keszlet_db, aktiv, kategoria_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE nev = VALUES(nev), ...`,
    [...]
  );
}
```

Van egy tartalék megoldás is: ha a MySQL épp nem fut (pl. valaki MySQL nélkül indítja a backendet fejlesztéshez), a szerver egy helyi JSON fájlból (`local-store.json`) szolgálja ki ugyanezeket az adatokat. Az `isDbDown` függvény dönti el, hogy tényleg kapcsolódási hiba van-e (mert csak akkor szabad átváltani, egy sima SQL hibát nem szabad így elnyelni):

```js
const KAPCSOLATI_HIBAK = ['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'ER_ACCESS_DENIED_ERROR', ...];

function isDbDown(err) {
  return Boolean(err && KAPCSOLATI_HIBAK.includes(err.code));
}
```

A docker-compose MySQL-je `utf8mb4` karakterkódolással indul, különben a seed fájl ékezetes betűiből `Ã³` és `Å‘` lenne.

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
