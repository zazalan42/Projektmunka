# Projekt Fejlesztési Terv (Plan)

A fejlesztés 10 hetes iterációkban, heti sprintek formájában valósul meg a 2026. november 23-i határidőig. Minden hétvégén közös meeting (szinkronizáció, Code Review, GitHub merge, feladatok újraosztása).

## Heti Bontás (1-10. Hét)

### 1. Hét: Alapozás és Infrastruktúra (Szept. 14 - Szept. 20)
- **Cél:** A környezet beállítása, repó inicializálása, alapvető struktúra megalkotása.
- **Frontend (Hanna & Richárd):**
  - React projekt inicializálása (Vite vagy Create React App).
  - Alapvető mappaszerkezet (`components`, `pages`, `assets`) és üres CSS fájlok létrehozása.
  - Egyszerű "Hello Webshop" főoldal összerakása.
- **Backend (Zalán & Botond):**
  - Node.js projekt init (`npm init`), Express.js telepítése, alap szerver (`server.js`) futtatása.
  - MySQL adatbázis és táblák megtervezése (Relációs séma véglegesítése).
  - MySQL script elkészítése a táblák (Products, Users, Orders) létrehozásához.

### 2. Hét: Adatbázis Kapcsolat és Backend Alapok (Szept. 21 - Szept. 27)
- **Cél:** A Backend össze tudjon kapcsolódni az adatbázissal.
- **Frontend (Hanna & Richárd):**
  - React Router DOM beállítása.
  - Alapvető elrendezés (Layout, Navbar, Footer) elkészítése.
  - Statikus (mock) adatokkal feltöltött terméklista design elkészítése.
- **Backend (Zalán & Botond):**
  - `mysql2` csomaggal a kapcsolat kialakítása a MySQL adatbázishoz.
  - Alapvető API végpont (GET `/api/products`) létrehozása, ami visszaadja a termékeket az adatbázisból.

### 3. Hét: Regisztráció és Bejelentkezés [MVP] (Szept. 28 - Okt. 4)
- **Cél:** Felhasználó kezelés alapjai (User Auth).
- **Frontend (Hanna & Richárd):**
  - Regisztrációs és Bejelentkezési űrlapok (UI) elkészítése.
  - Állapotkezelés (form state) és egyszerű validáció.
- **Backend (Zalán & Botond):**
  - POST `/api/register` és `/api/login` végpontok.
  - Jelszó hashelés (pl. bcrypt) és egyszerű token/session visszaadása.

### 4. Hét: Termékek Megjelenítése és Keresés (Okt. 5 - Okt. 11)
- **Cél:** A Frontend bekösse a Backend adatait.
- **Frontend (Hanna & Richárd):**
  - `fetch` API használatával a termékek lekérése a Backendről.
  - Keresőmező implementálása, ami szűr a megjelenített termékeken.
  - Egyedi termékoldal (Product Details) UI elkészítése.
- **Backend (Zalán & Botond):**
  - GET `/api/products/:id` végpont (egyedi termék lekérése).
  - Keresési funkció SQL query-ben (pl. `WHERE name LIKE %...%`).

### 5. Hét: Kosár Funkció (Okt. 12 - Okt. 18)
- **Cél:** Termékek kosárba tétele és kezelése.
- **Frontend (Hanna & Richárd):**
  - Kosár állapotának kezelése React `useState` / LocalStorage segítségével (hogy egyszerű legyen).
  - Kosár oldal UI elkészítése (mennyiség módosítása, törlés, végösszeg számítása).
- **Backend (Zalán & Botond):**
  - Besegítenek a frontendnek, illetve előkészítik az adatbázist a rendelések fogadására (Orders és OrderItems táblák véglegesítése).

### 6. Hét: Checkout és Rendelés Leadása (Okt. 19 - Okt. 25)
- **Cél:** A kosárból tényleges rendelés szülessen az adatbázisban.
- **Frontend (Hanna & Richárd):**
  - Checkout form (Szállítási és számlázási adatok bekérése).
  - Rendelés véglegesítése gomb bekötése a Backend API-hoz.
- **Backend (Zalán & Botond):**
  - POST `/api/orders` végpont elkészítése (elmenti a rendelést és a kosár tartalmát az adatbázisba).

### 7. Hét: Admin Dashboard Alapok (Okt. 26 - Nov. 1)
- **Cél:** Az admin felület vázának és a termékfeltöltésnek a megvalósítása.
- **Frontend (Hanna & Richárd):**
  - Külön Admin layout létrehozása (csak bejelentkezett adminoknak).
  - Űrlap új termékek hozzáadására (UI).
- **Backend (Zalán & Botond):**
  - Admin jogosultság ellenőrzés (middleware vagy egyszerű if ellenőrzés).
  - POST `/api/products` (új termék felvétele) és PUT/DELETE végpontok.

### 8. Hét: Rendelések Követése és Admin Funkciók (Nov. 2 - Nov. 8)
- **Cél:** A leadott rendelések kezelése.
- **Frontend (Hanna & Richárd):**
  - User Profil oldal: Saját rendelések listázása.
  - Admin oldal: Összes rendelés listázása és státuszuk (pl. 'Feldolgozás alatt', 'Kiszállítva') módosítása.
- **Backend (Zalán & Botond):**
  - GET `/api/orders/my-orders` és GET `/api/orders/all` végpontok.
  - PUT `/api/orders/:id/status` végpont.

### 9. Hét: Blog Rendszer (Nov. 9 - Nov. 15)
- **Cél:** Az extra blog funkció beépítése.
- **Frontend (Hanna & Richárd):**
  - Blog lista és blog bejegyzés olvasó UI.
  - Admin oldalon egyszerű "Új bejegyzés írása" UI.
- **Backend (Zalán & Botond):**
  - Blogposts tábla létrehozása.
  - GET, POST végpontok a bloghoz.

### 10. Hét: Tesztelés, Hibajavítás, Polírozás (Nov. 16 - Nov. 23)
- **Cél:** A projekt befejezése és beadásra kész állapotba hozása.
- **Mindenki (Közös feladatok):**
  - A funkciók végigtesztelése, bugok felkutatása és javítása.
  - UI finomhangolása (CSS csiszolása).
  - Dokumentációk befejezése (Notion, GitHub readme).
  - Prezentáció előkészítése.

## Hogyan dolgozzunk függetlenül a hetek során?
- **Git Branching:** A munka megkezdése előtt mindenki lekéri a legfrissebb `main` ágat, majd nyit egy saját ágat: `git checkout -b het[X]-[neved]`.
- **Moduláris felosztás:** A frontend és a backend külön porton fut (pl. React a 3000-en, Node a 5000-en). Hét közben a frontend használhat "mock" (kamu) adatokat, amíg a backend el nem készül a valódi API-val.
- **Kommunikáció:** Messengeren / Discordon szólunk egymásnak, ha egy végpont (API) elkészült, vagy ha valami elakadt és blokkolja a másik munkáját.
