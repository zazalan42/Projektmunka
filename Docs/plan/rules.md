# AI Agent Szabályok és Parancsok (Rules)

Ez a fájl az AI agenteknek (Claude Code, Antigravity stb.) szóló szigorú működési szabályokat és parancsokat tartalmazza. Az AI-nak minden interakció során figyelembe kell vennie ezeket.

## Alapvető Szabályok (Rules)

1. **Olvasd el a Context és Style fájlokat:** 
   Bármilyen kódírás megkezdése előtt kötelezően olvasd el a `context.md` és a `style.md` fájlokat. A kódnak egyetemi kezdő szintűnek kell lennie!

2. **Branch Kezelés:** 
   Soha ne commitolj közvetlenül a `main` branch-re. A munka megkezdésekor hozz létre egy új branch-et az alábbi formátumban: `het[X]-[neved]`, ahol X az aktuális hét száma, a neved pedig a fejlesztő neve (Hanna, Richard, Zalan, Botond).
   *Példa:* `git checkout -b het2-zalan`

3. **Kommentálás (Kód szinten):** 
   A generált kód minden logikai blokkját egyszerű, érthető magyar vagy angol kommenttel kell ellátni. (pl. `// Termékek lekérése az adatbázisból`).

4. **Dokumentációs Kötelezettség (GitHub & Notion):**
   Minden feladat befejezése után az AI-nak generálnia kell egy rövid összefoglalót a fejlesztő számára, amit ő betehet a Notion-be.

## Parancsok (Commands)

Ezeket a parancsokat a fejlesztő írhatja be neked a promptba. Ha ilyet látsz, pontosan kövesd az utasítást:

- `/start-task [hét] [név]`: 
  Hozd létre az új branch-et a megfelelő névvel, és készítsd elő a munkakörnyezetet a feladathoz.

- `/generate-weekly`: 
  Írj egy `weekly_[név].md` fájlt a gyökérkönyvtárba, ami részletesen (de egyszerű, diákos nyelvezettel) összefoglalja, hogy az adott héten mit csináltál a kódban, milyen fájlokat módosítottál, és milyen problémákba ütköztél. 

- `/finish-task`: 
  Mentsd el a fájlokat, készítsd el a Git commit-ot (írj egy egyszerű, érthető commit üzenetet, pl. `Terméklista komponens létrehozása`), pushold fel a branch-et, és írd meg a Pull Request leírását a felhasználónak.

- `/explain-like-a-student`:
  Magyarázd el az újonnan írt kódot úgy, mintha egy egyetemista magyarázná a tanárnak a vizsgán, hogy a fejlesztő (diák) fel tudjon készülni belőle.

- `/magyarazd-el [fájl vagy kódrészlet]`:
  Magyarázz el egy adott fájlt vagy konkrét kódrészletet részletesen, lépésről lépésre, hogy a fejlesztő pontosan megértse a működését.

## Tiltott Dolgok
- Ne használj TypeScriptet.
- Ne telepíts extra, komplex NPM csomagokat (mint Redux, GraphQL, Prisma) előzetes engedély nélkül. Csak a legszükségesebbeket (Express, MySQL2, React Router, bcrypt, jsonwebtoken).
- Ne optimalizáld túl a kódot; hagyd meg a kezdőkre jellemző kisebb "szépséghibákat".
