# Potion Brewery – feladatok személyenként

## Zalán (Backend)
- **Scope:** GitHub repó és branch struktúra, README és .gitignore, Git környezet beállítása és első commitok
- **1. hét:** Express szerver, Docker compose, szerver bind a Tailscale hálózathoz
- **2. hét:** MySQL2 connection pool (db.js), GET /api/categories
- **3. hét:** POST /api/auth/register (bcrypt) és POST /api/auth/login validációval
- **4. hét:** GET /api/products szűréssel, GET /api/search
- **5. hét:** Kosár API (GET, POST, DELETE /api/cart), pénznem konverzió arany/ezüst
- **6. hét:** POST /api/orders, GET /api/orders/my-orders
- **7. hét:** requireAdmin middleware, admin rendelés lekérdező és státuszváltó végpontok
- **8. hét:** Bankkártyás fizetés Stripe Checkouttal, fizetés ellenőrzés
- **9. hét:** Blog API, képfeltöltés tartalom alapú típusellenőrzéssel
- **10. hét:** Backend tesztek, hibajavítás, deployment előkészítése

## Boti (Backend)
- **Scope:** Adatbázis tervezés és SQL: séma, lekérdezések, tranzakciók, seed és tesztadatok
- **1. hét:** MySQL séma (schema.sql) rendelés és kosár táblákkal, README leírás
- **2. hét:** Tesztadatok (seeds.sql), adatbázis inicializáló script (init-db.js)
- **3. hét:** Felhasználói lekérdezések, egyedi email ellenőrzés, jogosultság-ellenőrző
- **4. hét:** Termékek és képek JOIN lekérdezése, LIKE kereső
- **5. hét:** Kosár tétel műveletek, ár- és készletellenőrzés a szerveren
- **6. hét:** Tranzakciókezelés a rendelés mentéséhez, rendelési tételek lekérdezése
- **7. hét:** Termék CRUD végpontok, rendelés státuszváltó query készletkezeléssel
- **8. hét:** Fizetési segédfüggvények és tesztek, csak Stripe teszt kulcs, egységes hibaüzenetek
- **9. hét:** Blog tábla, SQL modul, mintabejegyzések
- **10. hét:** Valódi termékadatok, seed adatok véglegesítése

## Hanna (Frontend)
- **Scope:** Adatmodell ábra, Webshop Relációs séma 
- **1. hét:** React projekt Vite-tal, React Router alap útvonalak
- **2. hét:** Navbar ikonokkal, Footer linkekkel
- **3. hét:** LoginModal, AuthContext
- **4. hét:** Akció banner, kiemelt ajánlatok, kereső modal
- **5. hét:** Kosár Drawer, CartContext, kosár számláló jelvény
- **6. hét:** Checkout űrlap szállítási adatokkal, rendelés sikeres oldal
- **7. hét:** Védett AdminLayout, új varázsital űrlap, frontend újratervezés
- **8. hét:** UI frissítés: futó sáv, új menü, Blog/Kapcsolat/Hamarosan oldalak, új színvilág
- **9. hét:** Blog oldal Markdown megjelenítéssel, blog találatok a keresőben
- **10. hét:** Potion főző felület, új belépés/regisztráció, sötét mód, angol fordítás

## Ricsi (Frontend)
- **Scope:** Frontend felület: layout és stílusok, űrlapok, kosár és rendelés nézetek, admin felületek, reszponzív nézet
- **1. hét:** Globális CSS és változók, reszponzív layout keret, README bővítés
- **2. hét:** Oldalsó menü (Drawer), kategóriák listázása animációval
- **3. hét:** Regisztrációs űrlap mezővalidációval, profil lenyíló menü
- **4. hét:** Blog és ajánlott termék kártyák, élő keresési találatok
- **5. hét:** Kosár tételek darabszámmal és törléssel, fantasy valuta kijelzés
- **6. hét:** Rendelés összegző, saját rendelések nézet
- **7. hét:** Admin terméklista ár- és készletmódosítással, rendeléskezelő felület
- **8. hét:** Fizetési mód választás, profil ablak bezáró gomb
- **9. hét:** Admin blog szerkesztő Markdownnal, képfeltöltéssel, élő előnézettel
- **10. hét:** Reszponzív és mobil nézet, felületi hibák javítása
