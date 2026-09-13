# 1. Hét: Feladatkiosztás és Munkafolyamat

A projektterv (`docs/plan/plan.md`) és a megbeszéltek alapján így érdemes elosztani a feladatokat az első héten, és így fog kinézni a független munka a gyakorlatban.

## 🎯 1. Heti Feladatkiosztás (Szept. 14 - Szept. 20)

### Frontend Csapat
* **Hanna:** 
  * React projekt inicializálása Vite segítségével (`npm create vite@latest`).
  * A "Hello Webshop" alapértelmezett főoldal vázlatának elkészítése.
* **Richárd:** 
  * Alapvető mappaszerkezet kialakítása az `src` mappán belül (`components`, `pages`, `assets`).
  * Az alapvető, globális CSS fájlok létrehozása és bekötése.

### Backend Csapat
* **Zalán (Te):** 
  * Node.js projekt inicializálása (`npm init`).
  * Express.js telepítése és az alap webszerver (`server.js`) megírása, ami képes elindulni.
* **Botond:** 
  * Adatbázis séma (táblák, kapcsolatok) véglegesítése a meglévő tervek alapján.
  * A MySQL inicializáló szkript (pl. `schema.sql`) megírása, ami legenerálja a `Products`, `Users` és `Orders` táblákat az adatbázisban.

---

## 🚀 Hogyan néz ki a független munka a gyakorlatban?

A projekt sikere azon múlik, hogy a frontend és a backend csapat ne blokkolja egymást. A valódi fejlesztés során ez a következő lépésekből áll:

### 1. Branching (Saját ágon dolgozás)
A hét elején mindenki letölti (pull) a legfrissebb `main` ágat a GitHubról, majd nyit magának egy újat (pl. `git checkout -b het1-zalan`). Mindenki **csak a saját ágán** dolgozik, így fizikai lehetetlenség, hogy véletlenül felülírjátok egymás kódját.

### 2. Az API "Szerződés" (API Contract) megkötése
A vasárnapi meetingeken (mielőtt a munka elkezdődne) a csapat szóban megegyezik, hogy pontosan milyen adatokat fog szolgáltatni a backend.
* **Példa:** Megbeszélitek, hogy a `/api/products` végpont egy ilyen formátumú JSON listát fog visszaadni:
  ```json
  [
    { "id": 1, "name": "Cipő", "price": 15000, "description": "Szép cipő" }
  ]
  ```

### 3. Frontend Fejlesztés (Mock adatokkal)
Hanna és Richárd a megegyezés után nem várnak a backendre. Létrehoznak a React projektben egy fájlt (pl. `mockData.js`), amibe beletesznek pár kitalált terméket a megbeszélt JSON formátumban.
* A React komponenseket úgy építik meg, hogy ezeket a statikus, "kamu" adatokat jelenítsék meg.
* A frontend eközben egy külön porton fut (pl. `localhost:3000`).

### 4. Backend Fejlesztés
Te és Botond eközben építitek a szervert, ami egy másik porton fog futni (pl. `localhost:5000`). 
* Megírjátok a logika SQL lekérdezését, és olyan eszközökkel, mint a Postman vagy csak a böngésző, leellenőrzitek, hogy a szerveretek valóban olyan JSON formátumot ad-e vissza, amiben a megbeszélésen megegyeztetek.

### 5. Rugalmas Kommunikáció
Ha Richárd fejlesztés közben rájön, hogy a terméknél kéne egy `imageUrl` mező is a képeknek, ír a csoportba (Discord/Messenger). A backendesek rábólintanak, hozzáadják az SQL-hez, a frontendesek pedig frissítik a mock adatukat.

### 6. Összekötés (Integráció)
Amikor a backend elkészül a végponttal (mondjuk csütörtökön), szóltok a frontendnek. Ők ekkor törlik a `mockData.js` használatát, és egy egyszerű `fetch('http://localhost:5000/api/products')` hívással kicserélik a forrást. Mivel a JSON formátum megegyezik a mockkal, **a frontend azonnal, hibátlanul fog működni a valódi adatokkal is.**

### 7. Hétvégi Code Review és Merge
A hét végén mindenki feltölti a branch-ét a GitHubra. A közös meetingen csináltok egy-egy Pull Requestet, megnézitek mit csinált a másik, és ha minden jó, egyesítitek (merge) a kódokat a `main` ágba, hogy a következő hetet mindenki a legfrissebb állapottal kezdhesse.
