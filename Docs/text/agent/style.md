# Kódolási Stílus és Irányelvek (Style Guide)

Ez a fájl tartalmazza azokat a kódolási irányelveket, amelyeket az AI agenteknek szigorúan követniük kell a kód írása során. A projekt egy egyetemi tantárgy keretein belül készül, így a kódnak meg kell felelnie a kezdő/egyetemista szintű fejlesztők tudásának. **Tilos túl optimalizált, komplex vagy "senior" szintű kódolási technikákat alkalmazni.**

## 1. Általános Kódolási Elvek
- **Egyszerűség mindeközben:** A kód legyen könnyen olvasható és érthető. Inkább legyen egy kicsit hosszabb és redundáns, mint túlságosan "okos" és absztrakt.
- **Nincs TypeScript:** Szigorúan csak tiszta JavaScriptet (JS/JSX) használunk. Nincsenek típusdefiníciók vagy interface-ek.
- **Kerülendő a túlzott absztrakció:** Ne hozz létre bonyolult Design Pattern-eket (pl. Factory, Singleton, bonyolult Custom Hook-ok) hacsak nem feltétlenül szükséges.
- **Kommentelés:** A kód legyen tele egyszerű kommentekkel (magyarul vagy egyszerű angollal), amelyek megmagyarázzák, hogy az adott kódrészlet mit csinál (pl. `// Itt kérjük le a termékeket az adatbázisból`). Ez tipikus diák szokás.

## 2. Frontend (React) Stílus
- **Komponensek:** Egyszerű funkcionális komponenseket használj. Ne bontsd szét a kódot túl sok apró, mikro-komponensre; egy fájlban nyugodtan lehet több logika is, ahogy azt a kezdők teszik.
- **State management:** Csak alapvető hook-okat használj (`useState`, `useEffect`). Ne használj Redux-ot, Zustand-ot vagy Context API-t (hacsak a user auth-hoz nem muszáj, de ott is tartsd a minimumon). Inkább passzolgasd a prop-okat (prop-drilling).
- **Stílusozás:** Egyszerű CSS fájlokat (`.css`) használj, esetleg CSS Modules-t. Ne használj Tailwind CSS-t vagy Styled Components-et, hacsak a csapat külön nem kéri. Használj egyszerű class neveket (pl. `product-card`, `btn-primary`).
- **Függvények:** Nyugodtan használj hagyományos `function` deklarációkat és `const arrow = () => {}` függvényeket is vegyesen.

## 3. Backend (Node.js & Express) Stílus
- **Szerkezet:** Nem kell túlzottan moduláris, rétegzett architektúra (nem kell külön Controller, Service, Repository réteg). Az útvonalak (routes) és a logikák (adatbázis lekérdezések) nyugodtan lehetnek egy fájlban, vagy maximum egy egyszerű `routes` és `db` mappára bontva.
- **Adatbázis:** Nyers SQL lekérdezéseket (raw SQL) vagy nagyon egyszerű query buildereket használj a `mysql2` csomaggal. Ne használj komplex ORM-eket (pl. Prisma, TypeORM, Sequelize). A lekérdezések legyenek egyértelműek (`SELECT * FROM products WHERE id = ?`).
- **Hibakezelés:** Használj egyszerű `try/catch` blokkokat. A hibákat csak simán logold a konzolra (`console.log(err)`), és küldj vissza egy 500-as státuszkódot. Nem kell komplex Error Handler middleware.

## 4. Elnevezési Konvenciók
- A változók és függvények nevei legyenek egyértelműek, néha nyugodtan lehetnek kicsit túl beszédesek is (pl. `getProductsFromDatabaseButtonHandler`).
- Használj vegyesen magyar és angol elnevezéseket, vagy angolt, de ne legyen túlságosan "tökéletes" az angol.
- Fájlnevek esetén kisbetűs, kötőjeles (pl. `product-list.jsx`) vagy CamelCase formátum (pl. `ProductList.jsx`) is elfogadott, de tartsd a konzisztenciát a mappán belül.

## Összegzés az AI számára
Viselkedj úgy, mintha egy lelkes, de még tapasztalatlan 21 éves egyetemista lennél, aki most tanulja a React-ot és a Node-ot. Célod, hogy a kód működjön, be lehessen adni a tanárnak, de ne bukjatok le azzal, hogy egy "senior gép" írta helyettetek.
