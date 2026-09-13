# Fejlesztés és Szerver (Deployment) Stratégia

Ez a dokumentum azt írja le, hogy hogyan futtatjuk a projektet a fejlesztési időszak alatt, és hogyan készítjük elő az éles szerverre való publikálásra (deployment).

## 1. Fejlesztési szakasz (Lokális környezet)

A fejlesztés során **nem bérlünk és nem használunk központi szervert**. Mindenki a saját laptopján (lokálisan) futtat mindent:
- **Saját Adatbázis:** Mindenki feltelepíti a gépére a MySQL-t, és lefuttatja a Botond által megírt adatbázis-készítő szkriptet.
- **Backend & Frontend:** A Node.js (pl. a `5000`-es porton) és a React (pl. a `3000`-es porton) is mindenki saját gépén, a `localhost`-on indul el.

**Ennek előnyei:**
- Ingyenes és azonnal működik.
- Lehet internetkapcsolat nélkül is kódolni (pl. utazás közben).
- Elszigetelt: ha valaki elrontja vagy letörli a saját tesztadatait, azzal nem teszi tönkre a csapattársai munkáját.

## 2. Felkészülés az élesítésre (Ami változik a kódolásban)

Ahhoz, hogy a projekt a félév végén zökkenőmentesen kikerülhessen a világhálóra, **egy nagyon fontos szabályt be kell tartani az első naptól kezdve**:
Szigorúan tilos fixen a kódba égetni a `localhost` linkeket vagy az adatbázis jelszavakat! 

Helyette úgynevezett **környezeti változókat (`.env` fájlokat)** fogunk használni.
- *Helytelen megközelítés (fixált):* `fetch('http://localhost:5000/api/products')`
- *Helyes, szerver-kész megközelítés:* `fetch(process.env.REACT_APP_API_URL + '/api/products')`

**Hogyan működik?**
Készítünk egy rejtett `.env` fájlt. Fejlesztés közben ez a fájl mindenki gépén a `localhost`-ra fog mutatni. Amikor azonban felrakjuk a projektet egy igazi felhős szerverre, ott az `.env` fájlba már az éles webcím és adatbázis jelszó kerül. Így **anélkül tudjuk élesíteni a projektet, hogy egyetlen sort is át kéne írni magában a kódban.**

## 3. A 9-10. Hét (A tényleges Deployment)

Amikor a projekt funkciói elkészültek, az alábbi módon tesszük elérhetővé az interneten a tanár és bárki más számára:

1. **Adatbázis (Database):** Keresünk egy ingyenes felhős MySQL szolgáltatót (pl. Aiven, Railway, TiDB), és feltöltjük oda a végleges adatbázis sémát és adatokat.
2. **Backend (API):** A Node.js kódot publikáljuk egy alkalmazás-tárhelyre (pl. Render, Railway vagy Heroku). Ez a backend fog rácsatlakozni az új felhős adatbázisunkra.
3. **Frontend (UI):** A React alkalmazást (miután összekötöttük a Render-en futó backend URL-jével az `.env` változón keresztül) feltöltjük a Vercel-re vagy a Netlify-ra.

A folyamat végén a teljes rendszer egy publikus weblinkről (pl. `webshop-projekt.vercel.app`) lesz elérhető.
