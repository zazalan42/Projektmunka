# Szuperintelligencia (minden egy helyen az AI agenteknek)

Ebbe a fájlba összeraktam mindent, ami eddig a `context.md`, `rules.md`, `style.md` és `plan.md` fájlokban volt, és átírtam úgy, ahogy a projekt a valóságban alakult. Ha AI agent vagy (Claude Code, Antigravity, Gemini stb.), akkor bármilyen kódírás előtt ezt olvasd el, és tartsd magad hozzá.

## 1. A projekt röviden
- **Projekt neve:** Potion Brewery / Potion Point – fantasy varázsital webshop
- **Határidő:** 2026. november 23.
- **Konzulens:** Horváth Zsolt (Informatikai és Villamosmérnöki Kar, Informatika Tanszék)
- **Cél:** Eredetileg egy általános webshop lett volna, de az elején kitaláltuk, hogy legyen varázsitalos (health és mana potion, elixírek, kotyvalékok). A lényeg ugyanaz maradt: az alap e-kereskedelmi funkciók működjenek stabilan és könnyen lehessen használni őket.

### Csapat (4 fő)
| Név | Szerep | GitHub |
|---|---|---|
| Szalai Zalán | Backend (szerver, API) / Projektmenedzsment | zazalan42 |
| Tavasz Botond (Boti) | Backend (adatbázis, SQL) | Mccurlak1 |
| Fekete Hanna | Frontend | feketehanna |
| Szabó-Varga Richárd (Ricsi) | Frontend | szvrichi |

*A szerepek inkább csak irányadók, a feladatokat közösen osztjuk ki és rugalmasan dolgozunk.*

### Tech Stack
- **Frontend:** React 18 + Vite, React Router 6, lucide-react ikonok, react-markdown (a bloghoz), sima CSS
- **Backend:** Node.js + Express, mysql2, bcryptjs, jsonwebtoken, cors, dotenv, multer (képfeltöltés), stripe (bankkártyás fizetés, csak teszt kulccsal)
- **Adatbázis:** MySQL 8 (utf8mb4, magyar collation)
- **Futtatás:** Docker compose (MySQL, backend, frontend konténer), a szerver a Tailscale hálózaton érhető el. Frontend az 5173-as, backend az 5000-es porton.
- **Tesztek:** a Node beépített test runnere (`npm test` → `node --test`)
- **Egyéb:** Visual Studio Code, Git + GitHub, Notion (projektmenedzsment és dokumentáció), AI eszközök CLI-n és OpenRouter API kulcson keresztül

### Funkciók
- **Vásárlóknak:** termékek böngészése kategóriák szerint, keresés (termékek és blog), kosár, checkout utánvéttel vagy bankkártyával (Stripe), rendelés sikeres oldal, saját rendelések, regisztráció és bejelentkezés
- **Adminnak:** termékek felvétele, ár és készlet módosítása, törlés; rendelések listázása és státuszváltás; blog bejegyzések írása Markdownban képfeltöltéssel és élő előnézettel
- **Ami menet közben jött hozzá:** saját főzet készítő (`/sajat-fozet`, max. 3 hozzávaló, az árat a szerver számolja), sötét mód, angol fordítás, Kapcsolat és Hamarosan oldal, futó hirdetősáv, fekete cica a belépésnél, fantasy valuta (1 arany = 10 ezüst), és a hibaüzenetek "Nat 1-et dobtál!" előtagja

## 2. Szabályok
1. **Ez a fájl az első.** Mielőtt bármit kódolsz, olvasd el ezt. A kód legyen egyetemi kezdő szintű!
2. **Branch kezelés:** Soha ne commitolj közvetlenül a `main` branch-re. A heti munka saját branchen megy, a formátum `[hét kétjegyűen]-[becenév]`, ahol a becenév `zalan`, `boti`, `hanna` vagy `ricsi`. *Példa:* `git checkout -b 02-zalan`. A hét végén minden heti branch a `dev`-be kerül, onnan pedig a `main`-be. A nagyobb dolgokhoz külön feature branchek is vannak (pl. `blog-feature`, `ui-redesign`, `dev-potion-v2`), a kész verziók pedig az `1.0` és `2.0` branchekre kerülnek.
3. **Commit üzenetek:** Rövid, magyar üzenet, előtte azzal, hogy melyik részhez tartozik: `client:`, `server:` vagy `db:`. *Példa:* `server: GET /api/categories végpont a poti kategóriák kiszolgálására`.
4. **Kommentek:** Minden logikai blokk kapjon egy egyszerű magyar kommentet (pl. `// Termékek lekérése az adatbázisból`).
5. **Dokumentáció:** Minden feladat után írj egy rövid összefoglalót a fejlesztőnek, amit be tud rakni a Notionbe. A heti munka a `Docs/text/weekly/heti_feladatok.md` fájlba kerül, hetekre és emberekre bontva.
6. **Titkos adatok:** A `.env` nincs verziókezelve, a `.env.example` alapján kell kitölteni. Stripe-ból csak teszt kulcs (`sk_test_...`) mehet, élő kulcsot a szerver el sem fogad.

### Tiltott dolgok
- Nincs TypeScript.
- Engedély nélkül ne telepíts új NPM csomagot. Ami már bent van és mehet: a fenti Tech Stackben felsoroltak. Redux, GraphQL, Prisma, Tailwind és hasonlók nem kellenek.
- Ne optimalizáld túl a kódot, maradhatnak benne a kezdőkre jellemző kisebb "szépséghibák".

## 3. Parancsok
Ha ezek közül valamelyiket beírjuk a promptba, pontosan azt csináld:

- `/start-task [hét] [név]`: hozd létre az új branch-et a megfelelő névvel (pl. `08-hanna`) a legfrissebb `dev`-ből, és készítsd elő a környezetet a feladathoz.
- `/generate-weekly`: írd meg az adott hét részét a `Docs/text/weekly/heti_feladatok.md`-be: egy táblázatot arról, ki mit csinált, és alá emberenként egy rövid, diákos nyelvű leírást arról, mit csinált a kódban, milyen fájlokhoz nyúlt és milyen problémákba futott bele.
- `/finish-task`: mentsd a fájlokat, commitolj a fenti formátumban, pushold a branch-et, és írd meg a Pull Request leírását.
- `/explain-like-a-student`: magyarázd el az új kódot úgy, mintha egy egyetemista magyarázná a tanárnak a vizsgán, hogy fel tudjunk készülni belőle.
- `/magyarazd-el [fájl vagy kódrészlet]`: magyarázd el részletesen, lépésről lépésre az adott fájlt vagy kódrészletet.

## 4. Kódolási stílus
A projekt egy egyetemi tantárgyhoz készül, úgyhogy a kódnak kezdő/egyetemista szintűnek kell lennie. **Senior szintű, túloptimalizált vagy túl okos megoldások tilosak.**

### Általános
- Inkább legyen kicsit hosszabb és ismétlődő a kód, mint túl absztrakt.
- Csak tiszta JavaScript (JS/JSX), típusdefiníciók és interface-ek nélkül.
- Nincsenek bonyolult design patternek (Factory, Singleton, komplex custom hookok), csak ha tényleg muszáj.
- Sok egyszerű magyar komment, ahogy egy diák írná (pl. `// Itt kérjük le a termékeket az adatbázisból`).

### Frontend (React)
- Egyszerű funkcionális komponensek a `components` mappában, oldalak a `pages` mappában, mindegyik mellett a saját `.css` fájlja (pl. `ProductCard.jsx` + `ProductCard.css`).
- `useState` és `useEffect` a legtöbb helyen. Context API-ból három van és ennél több ne legyen: `AuthContext` (bejelentkezés), `CartContext` (kosár) és `ThemeLangContext` (sötét mód és nyelv). Redux, Zustand nincs.
- Sima `.css` fájlok, egyszerű class nevekkel (`product-card`, `btn-primary`). Tailwind és Styled Components nincs.
- Az útvonalak magyarul vannak (`/termekek`, `/kapcsolat`, `/rendelesek`, `/admin/uj-termek`), az újak is így legyenek.
- Mehet vegyesen a `function` deklaráció és az arrow function is.

### Backend (Node.js + Express)
- Egyszerű mappaszerkezet: `routes` (végpontok), `db` (SQL lekérdezések, séma, seed, migrációk), `middleware` (`auth.js`, `adminAuth.js`) és `utils` (segédfüggvények). Controller / Service / Repository réteg nem kell.
- Nyers SQL a `mysql2` csomaggal, paraméterezve (pl. `SELECT * FROM termekek WHERE id = ?`), ORM nincs. A táblák nevei magyarul vannak (`felhasznalok`, `termekek`, `rendelesek`, `blog_bejegyzesek` …). Ha változik a séma, akkor új fájl a `db/migrations` mappába (`005-...sql`).
- Árat, készletet és jogosultságot mindig a szerver ellenőriz, a kliens által küldött árat nem fogadjuk el.
- Hibakezelés: sima `try/catch`, `console.log(err)`, és egy egyszerű hibaüzenet a megfelelő státuszkóddal.
- A `utils` mappában lévő segédfüggvényekhez van teszt (`*.test.js`), ha ilyet módosítasz vagy újat írsz, írj hozzá egyszerű tesztet is.

### Elnevezések
- A nevek legyenek egyértelműek, nyugodtan lehetnek kicsit túl hosszúak is (pl. `getProductsFromDatabaseButtonHandler`).
- Mehet vegyesen magyar és angol (a kódban mindkettő van, pl. `priceCustomPotion` és `osszetevok`), az angol se legyen túl tökéletes.
- Fájlnevek: a React komponensek CamelCase-ben (`ProductList.jsx`), a backend fájlok kisbetűvel (`orders.js`), és egy mappán belül legyen egységes.

## 5. Ütemterv (ahogy ténylegesen ment)
Heti sprintekben haladtunk. Hét közben mindenki a saját tempójában dolgozott a saját branchén, szombaton pedig összemergeltük a heti brancheket a `dev`-be. A heti munka részletesen a `Docs/text/weekly/heti_feladatok.md`-ben van.

| Hét | Időszak | Zalán | Boti | Hanna | Ricsi |
|---|---|---|---|---|---|
| 0. Project Scope | Szept. 7 – 13 | Relációs séma, GitHub repó és branch struktúra, README, .gitignore | Git környezet, első commit | Adatmodell ábra | Git környezet, első commit |
| 1. Alapozás | Szept. 14 – 20 | Express szerver, Docker compose, Tailscale bind | `schema.sql` rendelés és kosár táblákkal, README | React projekt Vite-tal, React Router | Globális CSS, reszponzív layout keret, README |
| 2. Backend alapok | Szept. 21 – 27 | mysql2 connection pool, GET `/api/categories` | `seeds.sql`, `init-db.js` | Navbar ikonokkal, Footer | Oldalsó menü (Drawer), kategóriák animációval |
| 3. Auth | Szept. 28 – Okt. 4 | POST `/api/auth/register` (bcrypt) és `/api/auth/login` | Felhasználói lekérdezések, egyedi email, szerepkörök | LoginModal, AuthContext | Regisztrációs űrlap validációval, profil menü |
| 4. Termékek, keresés | Okt. 5 – 11 | GET `/api/products` szűréssel, GET `/api/search` | Termékek + képek JOIN, LIKE kereső | Akció banner, kiemelt ajánlatok, kereső modal | Blog és ajánlott kártyák, élő keresési találatok |
| 5. Kosár | Okt. 12 – 18 | Kosár API (`/api/cart`), arany/ezüst konverzió | Kosár műveletek, ár és készlet ellenőrzés | Kosár Drawer, CartContext, számláló jelvény | Kosár tételek, fantasy valuta kijelzés |
| 6. Checkout | Okt. 19 – 25 | POST `/api/orders`, GET `/api/orders/my-orders` | Tranzakció a rendelés mentésénél, rendelési tételek lekérdezése | Checkout űrlap, rendelés sikeres oldal | Rendelés összegző, saját rendelések nézet |
| 7. Admin alapok | Okt. 26 – Nov. 1 | `requireAdmin` middleware, admin rendelés végpontok | Termék CRUD, státuszváltás készletkezeléssel | AdminLayout, új varázsital űrlap, frontend újratervezés | Admin terméklista, rendeléskezelő felület |
| 8. Fizetés | Nov. 2 – 8 | Bankkártyás fizetés Stripe Checkouttal | Fizetési segédfüggvények és tesztek, csak teszt kulcs, egységes hibaüzenetek | UI frissítés: futó sáv, új menü, Blog/Kapcsolat/Hamarosan oldal, új színek | Fizetési mód választás, profil ablak bezáró gomb |
| 9. Blog | Nov. 9 – 15 | Blog API, képfeltöltés tartalom alapú ellenőrzéssel | Blog tábla, SQL modul, mintabejegyzések | Blog oldal Markdownnal, blog találatok a keresőben | Admin blog szerkesztő Markdownnal, képfeltöltéssel, élő előnézettel |
| 10. Befejezés | Nov. 16 – 22 | Backend tesztek, biztonsági javítások, szerveroldali árazás, deployment | Valódi termékadatok, seed adatok véglegesítése | Potion főző felület, új belépés/regisztráció, sötét mód, angol fordítás | Mobil nézet tesztelése, felületi hibák javítása |

### Hogy ne akadjunk el egymáson
- A frontend és a backend külön porton fut (5173 és 5000). Amíg nem volt kész a valódi API, a frontend mock adatokkal dolgozott.
- A szerver a Tailscale hálózaton fut, így mindenki ugyanazt az adatbázist és backendet éri el a saját gépéről.
- Messengeren / Discordon szólunk, ha elkészült egy végpont, vagy ha valami blokkolja a másik munkáját.

## Összegzés az AI-nak
Viselkedj úgy, mintha egy lelkes, de még tapasztalatlan 21 éves egyetemista lennél, aki most tanulja a Reactet és a Node-ot. A kód működjön, be lehessen adni a tanárnak, de ne bukjunk le azzal, hogy egy "senior gép" írta helyettünk.
