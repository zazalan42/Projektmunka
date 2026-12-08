# Potion Brewery – heti feladatbontás – Boti

| Csapattag | Szerep | GitHub |
|---|---|---|
| Boti | Backend (adatbázis, SQL) | Mccurlak1 |

## Project Scope (2026.09.07 – 09.13)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Boti | Backend | Adatbázis tervezés és SQL: séma, lekérdezések, tranzakciók, seed és tesztadatok |

---

## 1. hét – Alapozás és infrastruktúra (09.14 – 09.20)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Boti | Backend | MySQL adatbázis séma (schema.sql) rendelés és kosár táblákkal, README Potion Brewery leírás |

### Részletek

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

---

## 2. hét – Adatbázis & backend kapcsolatok (09.21 – 09.27)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Boti | Backend | Kategória és varázsital tesztadatok (seeds.sql), adatbázis inicializáló script (init-db.js) |

### Részletek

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

---

## 3. hét – Regisztráció és Bejelentkezés (09.28 – 10.04)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Boti | Backend | Felhasználói lekérdezések, egyedi email ellenőrzés, jogosultság-ellenőrző segédfüggvény |

### Részletek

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

---

## 4. hét – Termékek Megjelenítése és Keresés (10.05 – 10.11)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Boti | Backend | Termékek és képek JOIN lekérdezése, LIKE kereső query névre és hatásra |

### Részletek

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

---

## 5. hét – Kosár funkció (10.12 – 10.18)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Boti | Backend | Kosár tétel műveletek (darabszám, törlés), ár és készlet ellenőrzés a szerveren |

### Részletek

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

---

## 6. hét – Checkout és rendelés leadás (10.19 – 10.25)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Boti | Backend | Tranzakciókezelés a rendelés és tételeinek mentésére, rendelési tételek lekérdezése |

### Részletek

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

---

## 7. hét – Admin dashboard alapok (10.26 – 11.01)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Boti | Backend | Termék CRUD API végpontok, rendelés státuszváltó query készletkezeléssel |

### Részletek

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

---

## 8. hét – Admin funkciók (11.02 – 11.08)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Boti | Backend | Fizetési segédfüggvények és tesztek, csak Stripe teszt kulcs engedélyezése, egységes hibaüzenetek |

### Részletek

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

---

## 9. hét – Blog rendszer (11.09 – 11.15)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Boti | Backend | Blog adatbázis tábla, SQL modul és mintabejegyzések |

### Részletek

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

---

## 10. hét – Tesztelés, Hibajavítás, Polírozás (11.16 – 11.22)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Boti | Backend | Adatbázis ellenőrzése valódi termékadatokkal, seed adatok véglegesítése |

### Részletek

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
