# Potion Brewery – heti feladatbontás

| Csapattag | Szerep | GitHub |
|---|---|---|
| Zalán | Backend (szerver, API) | zazalan42 |
| Boti | Backend (adatbázis, SQL) | Mccurlak1 |
| Hanna | Frontend | feketehanna |
| Ricsi | Frontend | szvrichi |

---

## Project Scope (2026.09.07 – 09.13)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Webshop relációs séma megtervezése, GitHub repó és branch struktúra felállítása, README és .gitignore |
| Boti | Backend | Git környezet beállítása és első commit a közös repóba |
| Hanna | Frontend | Adatmodell ábra elkészítése és feltöltése |
| Ricsi | Frontend | Git környezet beállítása és első commit a közös repóba |

## 1. hét – Alapozás és infrastruktúra (09.14 – 09.20)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Express szerver inicializálása, Docker compose és szerver bind a Tailscale hálózathoz |
| Boti | Backend | MySQL adatbázis séma (schema.sql) rendelés és kosár táblákkal, README Potion Brewery leírás |
| Hanna | Frontend | React projekt inicializálása Vite-tal, React Router alap útvonalak |
| Ricsi | Frontend | Globális CSS stílusok és változók, reszponzív oldal layout keret, README bővítése |

## 2. hét – Adatbázis & backend kapcsolatok (09.21 – 09.27)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | MySQL2 connection pool (db.js), GET /api/categories végpont |
| Boti | Backend | Kategória és varázsital tesztadatok (seeds.sql), adatbázis inicializáló script (init-db.js) |
| Hanna | Frontend | Navbar komponens ikonokkal, Footer komponens linkekkel |
| Ricsi | Frontend | Oldalsó menü (Drawer) komponens, kategóriák dinamikus listázása animációval |

## 3. hét – Regisztráció és Bejelentkezés (09.28 – 10.04)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | POST /api/auth/register (bcrypt jelszó hash) és POST /api/auth/login végpontok validációval |
| Boti | Backend | Felhasználói lekérdezések, egyedi email ellenőrzés, jogosultság-ellenőrző segédfüggvény |
| Hanna | Frontend | Belépés felugró ablak (LoginModal), AuthContext a bejelentkezett felhasználóhoz |
| Ricsi | Frontend | Regisztrációs űrlap mezővalidációval, profil lenyíló menü |

## 4. hét – Termékek Megjelenítése és Keresés (10.05 – 10.11)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | GET /api/products szűréssel, GET /api/search keresési végpont |
| Boti | Backend | Termékek és képek JOIN lekérdezése, LIKE kereső query névre és hatásra |
| Hanna | Frontend | Főoldali akció banner és kiemelt ajánlatok, kereső modal ablak |
| Ricsi | Frontend | Blog és ajánlott termékek kártyák a főoldalon, élő keresési találatok |

## 5. hét – Kosár funkció (10.12 – 10.18)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Kosár API végpontok (GET, POST, DELETE /api/cart), pénznem konverzió aranyra és ezüstre |
| Boti | Backend | Kosár tétel műveletek (darabszám, törlés), ár és készlet ellenőrzés a szerveren |
| Hanna | Frontend | Becsúszó kosár Drawer, CartContext és kosár számláló jelvény |
| Ricsi | Frontend | Kosár tételek darabszámmal és törlés gombbal, fantasy valuta kijelzés |

## 6. hét – Checkout és rendelés leadás (10.19 – 10.25)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | POST /api/orders rendelés leadás, GET /api/orders/my-orders saját rendelések |
| Boti | Backend | Tranzakciókezelés a rendelés és tételeinek mentésére, rendelési tételek lekérdezése |
| Hanna | Frontend | Pénztár (Checkout) űrlap szállítási adatokkal, rendelés sikeres oldal |
| Ricsi | Frontend | Rendelés összegző nézet, saját rendelések nézet a profilban |

## 7. hét – Admin dashboard alapok (10.26 – 11.01)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Admin jogosultság middleware (requireAdmin), admin rendelés lekérdező és státuszváltó végpontok |
| Boti | Backend | Termék CRUD API végpontok, rendelés státuszváltó query készletkezeléssel |
| Hanna | Frontend | Védett AdminLayout navigációval, új varázsital űrlap, frontend újratervezés |
| Ricsi | Frontend | Admin terméklista ár- és készletmódosítással, rendeléskezelő felület |

## 8. hét – Admin funkciók (11.02 – 11.08)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Bankkártyás fizetés Stripe Checkouttal és fizetés ellenőrzéssel |
| Boti | Backend | Fizetési segédfüggvények és tesztek, csak Stripe teszt kulcs engedélyezése, egységes hibaüzenetek |
| Hanna | Frontend | UI frissítés: futó sáv, új menü, Blog/Kapcsolat/Hamarosan oldalak, új színvilág |
| Ricsi | Frontend | Fizetési mód választás a pénztárban, profil ablak bezáró gomb |

## 9. hét – Blog rendszer (11.09 – 11.15)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Blog API, képfeltöltés tartalom alapú típusellenőrzéssel |
| Boti | Backend | Blog adatbázis tábla, SQL modul és mintabejegyzések |
| Hanna | Frontend | Blog oldal Markdown megjelenítéssel, blog találatok a keresőben |
| Ricsi | Frontend | Admin blog szerkesztő Markdownnal, képfeltöltéssel és élő előnézettel |

## 10. hét – Tesztelés, Hibajavítás, Polírozás (11.16 – 11.22)

| Csapattag | Szerep | Feladat |
|---|---|---|
| Zalán | Backend | Backend tesztek futtatása, hibajavítás, deployment előkészítése |
| Boti | Backend | Adatbázis ellenőrzése valódi termékadatokkal, seed adatok véglegesítése |
| Hanna | Frontend | Potion főző felület, új belépés/regisztráció, sötét mód és angol fordítás |
| Ricsi | Frontend | Reszponzív és mobil nézet tesztelése, felületi hibák javítása |
