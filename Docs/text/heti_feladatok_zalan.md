# Potion Brewery – heti feladatbontás – Zalán

| Csapattag | Szerep | GitHub |
|---|---|---|
| Zalán | Backend (szerver, API) | zazalan42 |

## Project Scope (2026.09.07 – 09.13)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | GitHub repó és branch struktúra, README és .gitignore, Git környezet beállítása és első commitok |

### Részletek

#### Zalán – GitHub repó, README és .gitignore

**A feladat röviden:** Kellett egy közös GitHub repó, amibe mindenki dolgozik, egy README, ami elmondja, miről szól a projekt, és egy `.gitignore`, ami kiszűri azt, aminek nincs helye a repóban.

**Hogyan valósult meg:** A repóban hetekre és emberekre bontott branch rendszer van (`01-zalan`, `01-boti`, `02-hanna` …), plusz egy `dev` és egy `main` ág. Mindenki a saját ágán dolgozik, a hét végén pedig minden a `dev`-be, onnan a `main`-be kerül, így senki nem írja felül véletlenül a másik munkáját.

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

#### Zalán – Git környezet és első commitok

**A feladat röviden:** Git telepítése és beállítása, a repó leklónozása, és egy-egy első próba commit, hogy kiderüljön, működik-e a feltöltés.

**Hogyan valósult meg:** Beállítottam a gitben a nevet és az email címet (`git config`), leklónoztam a repót, és egy kis README módosítással megcsináltam az első commitokat („Boti első commitja”, „Ricsi első commitje”). Ezek a commitok kódot még nem tartalmaznak. Arra kellettek, hogy kiderüljön: van jogosultság, jó a beállítás, és működik a pusholás.

```bash
git config --global user.name "zazalan42"
git clone https://github.com/zazalan42/Projektmunka.git
git add README.md
git commit -m "Boti első commitja"
git push
```

Ezzel a hét végére mind a négyen tudtunk a közös repóba dolgozni, ami az egész csapatmunka alapja.

---

## 1. hét – Alapozás és infrastruktúra (09.14 – 09.20)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Express szerver inicializálása, Docker compose és szerver bind a Tailscale hálózathoz |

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

---

## 2. hét – Adatbázis & backend kapcsolatok (09.21 – 09.27)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | MySQL2 connection pool (db.js), GET /api/categories végpont |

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

---

## 3. hét – Regisztráció és Bejelentkezés (09.28 – 10.04)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | POST /api/auth/register (bcrypt jelszó hash) és POST /api/auth/login végpontok validációval |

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

---

## 4. hét – Termékek Megjelenítése és Keresés (10.05 – 10.11)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | GET /api/products szűréssel, GET /api/search keresési végpont |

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

---

## 5. hét – Kosár funkció (10.12 – 10.18)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Kosár API végpontok (GET, POST, DELETE /api/cart), pénznem konverzió aranyra és ezüstre |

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

---

## 6. hét – Checkout és rendelés leadás (10.19 – 10.25)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | POST /api/orders rendelés leadás, GET /api/orders/my-orders saját rendelések |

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

---

## 7. hét – Admin dashboard alapok (10.26 – 11.01)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Admin jogosultság middleware (requireAdmin), admin rendelés lekérdező és státuszváltó végpontok |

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

---

## 8. hét – Admin funkciók (11.02 – 11.08)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Bankkártyás fizetés Stripe Checkouttal és fizetés ellenőrzéssel |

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

---

## 9. hét – Blog rendszer (11.09 – 11.15)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Blog API, képfeltöltés tartalom alapú típusellenőrzéssel |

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

---

## 10. hét – Tesztelés, Hibajavítás, Polírozás (11.16 – 11.22)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Backend tesztek futtatása, hibajavítás, deployment előkészítése |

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
