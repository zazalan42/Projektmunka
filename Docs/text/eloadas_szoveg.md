# Potion Point – előadói szövegkönyv

Ez a szöveg a `potion_point_bemutato.pptx` diáihoz tartozik, és a `build_deck.py` innen tölti be
a diák előadói jegyzeteit is (a `## NN · …` szakaszokat). Ha itt átírtok valamit, a
`py build_deck.py` újrafuttatásával a pptx jegyzetei is frissülnek.

**Időkeret:** kb. 13–14 perc diák + kb. 4 perc élő demó, utána kérdések.

| Dia | Téma | Előadó | Idő |
|---|---|---|---|
| 01–05 | Címdia, projekt, csapat, munkamódszer, architektúra | Zalán | ~4 perc |
| 06–08 | Adatbázis, Boti hetei, tranzakciók | Boti | ~2,5 perc |
| 09–10 | Zalán hetei, belépés és fizetés | Zalán | ~2 perc |
| 11–12 | Hanna hetei, Főzetkeverő | Hanna | ~2 perc |
| 13–14 | Ricsi hetei, blogszerkesztő és mobil | Ricsi | ~2 perc |
| 15 | Biztonság | Zalán + Boti | ~1 perc |
| 16 | Tesztelés és üzembe helyezés | Zalán | ~45 mp |
| 17 | Élő demó | mindenki | ~4 perc |
| 18 | Összegzés, kérdések | Zalán | ~30 mp |

**Pár tipp:**
- Ne szóról szóra olvassátok fel, ez csak vázlat. Ha a saját szavaitokkal mondjátok, az jobb.
- Mutassatok rá a diára, amiről beszéltek („itt bal oldalt…”, „az arany keretes heteket…”).
- A `➜` kezdetű mondat az átadás a következő előadónak, ezt érdemes megtartani, így gördülékeny.
- Ha kifutunk az időből, a heti feladatos diáknál (07, 09, 11, 13) lehet a legtöbbet rövidíteni.

---

## 01 · Címdia
**Előadó:** Zalán · ~30 mp

Jó napot kívánunk! Szalai Zalán vagyok, és velem van Tavasz Boti, Fekete Hanna és Szabó-Varga Ricsi.

Ma a Potion Pointot mutatjuk be. Ez egy fantasy varázsital-webshop, amit négyen csináltunk a Projektmunka tárgyra, tíz hét alatt. Röviden: egy webáruház, ahol gyógyitalt, manaitalt és mindenféle elixírt lehet venni, arannyal és ezüsttel fizetve.

Kb. 13 percig a diákkal megyünk, utána élőben is megmutatjuk, hogy tényleg működik.

## 02 · A projekt
**Előadó:** Zalán · ~45 mp

Mit akartunk csinálni? Egy igazi, teljes webshopot, nem csak egy szép kirakatot. Van benne katalógus, valódi készletkezelés, kosár, online fizetés és admin felület. Közben viszont legyen játékos, ezért lett fantasy a téma. A pénz is ilyen: arany és ezüst, egy arany tíz ezüst.

Háromféle felhasználó van. A vendég regisztráció nélkül is böngészhet, kereshet, saját főzetet keverhet, sőt rendelhet is. A regisztrált felhasználó kosara a szerveren van, és visszanézheti a korábbi rendeléseit. Az admint Alkimista Mesternek hívjuk, ő kezeli a termékeket, a készletet, a rendeléseket és a blogot.

Jobb oldalt a főoldal látszik: fent világos módban magyarul, lent sötét módban angolul. Mindkettő működik, egy kattintással lehet váltani.

## 03 · A csapat
**Előadó:** Zalán · ~45 mp

Négyen vagyunk, két backendes és két frontendes.

Én a szervert és az API-t csináltam, plusz a fizetést és a teszteket, és én fogtam össze a projektet. Boti volt az adatbázis gazdája, tőle jön minden SQL. Hanna tervezte az adatmodellt, ő rakta össze a React alapokat és az arculatot, és az övé a Főzetkeverő. Ricsi csinálta a felületek nagy részét: űrlapok, kosár, rendelések, admin oldalak és a mobilnézet.

A kasztok, vagyis Paladin, Druida, Íjász és Mágus, nem véletlenek: a webshop Kapcsolat oldalán RPG-hősökként mutatkozunk be. Mindenki a saját részét maga fogja elmondani.

## 04 · Munkamódszer
**Előadó:** Zalán · ~45 mp

Szeptember elejétől november végéig dolgoztunk. Volt egy scope-hét, amikor eldöntöttük, mi kerül bele, utána tíz témahét: alapozás, adatbázis, belépés, termékek, és így tovább egészen a tesztelésig. Minden héten mind a négyen kaptunk egy konkrét feladatot, és ezt személyenként le is dokumentáltuk.

Gitben mindenki a saját heti ágán dolgozott, például 01-zalan vagy 02-hanna. A hét végén ezek a dev ágba kerültek, onnan a mainbe, így senki nem írta felül véletlenül a másik munkáját. A Tailscale olyan, mintha lenne egy saját, csak nekünk szóló VPN-ünk: el tudtuk érni egymás gépén a futó webshopot.

AI-ügynököket is használtunk, de csak segédeszközként. A tervezés, a kódátnézés és a tesztelés a mi dolgunk maradt.

## 05 · Architektúra
**Előadó:** Zalán · ~1 perc

A felépítés klasszikus, háromrétegű. Felül a React kliens az 5173-as porton, ez fut a böngészőben. Középen az Express API az 5000-esen, ez az „agy”: itt van a belépés, az árazás és a rendelés logikája. Alul a MySQL 8, ott vannak az adatok.

Mindhárom egy Docker Compose fájlban van, úgyhogy egyetlen docker compose up paranccsal elindul az egész webshop. A szerverek nem csak a saját gépen, hanem minden hálózaton figyelnek, ezért érték el a többiek is a Tailscale-en keresztül.

Van egy biztonsági háló is: ha a MySQL nem érhető el, például mert valaki adatbázis nélkül fejleszt, a backend átvált egy helyi JSON fájlra, és onnan adja ugyanazokat az adatokat. Kívülről két szolgáltatást használunk: a Stripe intézi a kártyás fizetést, a Nodemailer az e-maileket.

➜ Most átadom Botinak, ő az adatbázisról mesél.

## 06 · Adatbázis
**Előadó:** Boti · ~1 perc

Köszi! Az adatbázis úgy indult, hogy a scope-héten Hanna megrajzolta az adatmodellt és a relációs sémát, ez az ábra itt bal oldalt. Ez volt a tervrajz, én ebből írtam meg a tényleges, futtatható schema.sql-t.

A fő táblák: felhasználók, kategóriák, termékek és a képeik, kosártételek, rendelések és rendelési tételek, értékelések, később pedig migrációval jött a blog.

Három döntést emelnék ki. Az árakat egész számként, ezüstben tároljuk, így nincs tizedes kerekítési hiba, aranyra csak kiíráskor váltunk. A rendelési tételben külön elmentjük az akkori egységárat, mert ha holnap drágul egy ital, a tegnapi rendelés ára attól még nem változhat. És ha egy terméket törlünk, az valójában csak inaktív lesz, így a régi rendelésekben továbbra is látszik, mit vett valaki.

## 07 · Boti – heti feladatok
**Előadó:** Boti · ~45 mp

Itt látszik, mit csináltam hétről hétre. Lényegében azt az adatréteget építettem, amire Zalán végpontjai támaszkodnak.

Az elején jött a séma és a tesztadatok. A „seed” szó szerint magot jelent, ezekből nő ki a webshop, és úgy írtam meg őket, hogy akárhányszor újra lehessen futtatni hiba nélkül. Utána jöttek a felhasználós lekérdezések, majd a termékek a képeikkel. Itt LEFT JOIN kellett, hogy a kép nélküli termék se tűnjön el a listából. A keresőnél előtte kiszedem a speciális karaktereket, hogy ha valaki százalékjelet ír be, ne jöjjön vissza az összes termék.

Az arany keretes heteket, vagyis a tranzakciókat és a készletkezelést, a következő dián mutatom. A legvégén a tesztadatokat lecseréltem rendes, bolti minőségű termékekre.

## 08 · Boti – tranzakció
**Előadó:** Boti · ~1 perc

Egy rendelés mentése több lépés: elmentjük a rendelés fejlécét, a tételeket, levonjuk a készletet és kiürítjük a kosarat. Képzeljük el, hogy a fejléc már elmentődött, de a tételeknél elszáll a szerver. Lenne egy üres rendelésünk. Ezért mindez egy tranzakcióban fut: vagy minden sikerül, és a végén véglegesítjük, vagy ha bármi hiba van, minden visszagörgetődik, mintha semmi nem történt volna.

A készletet már a kosárnál a szerver ellenőrzi, mert a böngészőben bármit át lehet írni. Ha az admin töröltre állít egy rendelést, a termékek visszakerülnek a raktárba. Kitalált státuszt viszont nem fogad el, szóval „Elrabolták a sárkányok” nem lesz belőle.

Egy apróság még: minden hibaüzenet úgy kezdődik, hogy „Nat 1-et dobtál!”. Ez a D&D-ben a lehető legrosszabb dobás.

➜ Visszaadom Zalánnak.

## 09 · Zalán – heti feladatok
**Előadó:** Zalán · ~45 mp

A scope-héten én raktam fel a repót és a branch-rendszert, utána hétről hétre a backend végpontjait építettem.

Az első héten elindult az Express szerver Dockerben. Aztán jött az adatbázis-kapcsolat. Ez egy úgynevezett connection pool, ami olyan, mint egy taxiállomás: nem hívunk minden kéréshez új taxit, hanem a tíz közül mindig egy éppen szabadot használunk. Utána regisztráció és belépés, termékek és kereső, kosár, rendelés, majd az admin végpontok. Itt fontos a különbség: a 401-es hiba azt jelenti, hogy „nem tudom, ki vagy”, a 403-as pedig azt, hogy „tudom, ki vagy, de ehhez nincs jogod”.

Az utolsó héten teszteltem, javítottam, és előkészítettem az üzembe helyezést.

## 10 · Zalán – belépés és fizetés
**Előadó:** Zalán · ~1 perc

Két dolgot emelnék ki: a belépést és a fizetést.

A jelszót nem tároljuk el, csak egy bcrypttel összekevert, visszafejthetetlen változatát. Ha valaki ellopná az adatbázist, akkor se látná a jelszavakat. Ha jó az email és a jelszó, kapsz egy JWT tokent, ez a belépőkártyád. A hibaüzenet szándékosan nem mondja meg, hogy az email vagy a jelszó volt rossz, így nem lehet kipuhatolni, ki van regisztrálva. Az admin oldalakat a requireAdmin védi, ami minden kérésnél frissen megnézi az adatbázisban, hogy admin vagy-e. Ha valakitől elveszik a jogot, az azonnal érvényes.

A fizetést a Stripe intézi, mi soha nem látjuk a kártyaadatokat. A trükkös rész a végén van: a „sikeres fizetés” oldal címét bárki beírhatja, ezért a szerver magától a Stripe-tól kérdezi meg, hogy tényleg ki van-e fizetve. Csak teszt kulccsal fut, valódi pénz nem mozog.

➜ Most jön Hanna a frontenddel.

## 11 · Hanna – heti feladatok
**Előadó:** Hanna · ~45 mp

A scope-héten én terveztem az adatmodellt és a relációs sémát, amit Boti már mutatott. Utána átváltottam frontendre, és Vite-tal összeraktam a React projekt vázát. A React Router dönti el, melyik címen melyik oldal jelenjen meg.

Jött a menüsáv és a lábléc, aztán a belépés. Ehhez egy AuthContextet csináltam, ami olyan, mint egy közös memória: ebből az egész oldal tudja, ki van belépve. Ugyanígy a kosárhoz egy CartContextet. Vendégként a kosár a böngészőben van, belépéskor pedig átköltözik a szerverre, így semmi nem vész el belőle.

A 7–8. héten újraterveztem a felületet: futó hírsáv, új menü, Blog és Kapcsolat oldal, új színek. A 10. hét újdonságait a következő dián mutatom.

## 12 · Hanna – Főzetkeverő, sötét mód, két nyelv
**Előadó:** Hanna · ~1 perc

Az utolsó hét volt a kedvencem. Az első a Főzetkeverő. A hozzávalókat be lehet húzni az üstbe, legfeljebb hármat. A főzet színe a hozzávalók színeiből keveredik ki, az ár pedig élőben frissül: főzési díj plusz a hozzávalók ára. A kész főzetet el lehet nevezni és kosárba tenni. Az árat persze a szerver is újraszámolja, hogy ne lehessen csalni.

A második a sötét mód és az angol nyelv. Mivel minden szín CSS-változóban van, sötét módnál elég egy helyen átírni őket, és az egész oldal átszíneződik. A fordítás egy nagy szótár, és a böngésző megjegyzi, mit választottál.

A harmadik a belépőoldal: ott van egy fekete cica, ami a szemével követi, hova gépelsz, jelszónál eltakarja a szemét, rossz jelszónál pedig lekonyulnak a fülei.

➜ Átadom Ricsinek.

## 13 · Ricsi – heti feladatok
**Előadó:** Ricsi · ~1 perc

Én raktam le a közös stílusalapot: CSS-változók és egy keret, amibe minden oldal belekerül. Ezért tudta Hanna később egy helyen átszínezni az egész oldalt.

Utána jött az oldalsó menü és a regisztrációs űrlap mezővalidációval. Ez már beküldés előtt szól, ha rossz az email vagy túl rövid a jelszó, de a szerver attól még mindent újra ellenőriz. Aztán a termékkártyák és az élő kereső: gépelés közben jönnek a találatok, de negyed másodpercet vár, hogy ne menjen ki kérés minden egyes billentyűre.

A kosárban az árak „31 arany 2 ezüst” formában jelennek meg. Én csináltam a rendelés-összegzőt, a Rendeléseim oldalt, és az adminban a terméklistát, ahol helyben át lehet írni az árat és a készletet, meg a rendeléskezelőt. A 9–10. hetet a következő dián mutatom.

## 14 · Ricsi – blogszerkesztő és mobilnézet
**Előadó:** Ricsi · ~45 mp

Az egyik a blogszerkesztő az adminban. Vannak formázógombok, képet is lehet feltölteni, és jobb oldalt élőben látszik, hogy fog kinézni a cikk. Az előnézet ugyanaz a komponens, amit a blog oldal is használ, így pontosan azt látod, ami kikerül. A gombok logikáját külön függvényekbe tettem, így könnyű volt teszteket írni rájuk.

A másik a mobilnézet. Az utolsó héten végignéztem az egész oldalt telefonon és tableten. 19 media query van benne, 960 és 480 pixelnél vált a nézet: eltűnik a széles menü, és jön helyette a hamburger gomb. Közben minden felugró ablak Esc-re bezárul, és képernyőolvasóval is használható.

➜ Visszaadom Zalánnak és Botinak a biztonsághoz.

## 15 · Biztonság
**Előadó:** Zalán és Boti · ~1 perc

**Zalán:** A legfontosabb elvünk: a kliensben nem bízunk, bármit, ami a böngészőből jön, a szerver újra ellenőriz. A belépésnél van egy korlát: tizenöt percen belül tíz rossz próbálkozás után a szerver egy ideig nem enged többet. Képfeltöltésnél nem a fájlnevet nézzük, hiszen a virus.exe-t bárki átnevezheti cica.png-re, hanem a fájl első bájtjait, mert minden képformátum egy fix bájtsorral kezdődik. A blogban a Markdownt szűrjük, hogy ne fusson le benne script, a végén pedig biztonsági fejlécek és szigorú CORS zárja a sort.

**Boti:** Az adatbázis oldalon minden lekérdezés paraméterezett, így nem lehet SQL kódot becsempészni egy mezőbe. Az árat mindig a szerver számolja, a rendelésnél pedig zároljuk a termékeket, így két egyszerre vásárló nem tudja elvinni ugyanazt az utolsó üveget.

## 16 · Tesztelés és üzembe helyezés
**Előadó:** Zalán · ~45 mp

A backendben 120, a frontendben 80 automatikus teszt van, és mind zöld. Ezek például a fizetést, az árazást, a bemenetek ellenőrzését és a blogszerkesztőt nézik. Ezen felül kézzel is végigmentünk mindenen: mobilon, tableten, billentyűzettel, sötét módban és angolul.

Az üzembe helyezés egy paranccsal megy: docker compose up, és elindul a MySQL, a backend és a frontend. A backend megvárja, amíg az adatbázis tényleg válaszol, és csak utána indul. A jelszavak a .env fájlból jönnek, és ha valamelyik hiányzik, a Compose el sem indul, így véletlenül sem lehet jelszó nélkül élesíteni.

➜ És most nézzük meg élőben!

## 17 · Élő demó
**Előadó:** mindenki · ~4 perc

**Hanna:** (1) Ez a főoldal, fent fut a hírsáv. Átváltok sötét módba, aztán angolra, és vissza.

**Ricsi:** (2) Beírom a keresőbe, hogy „mana”, és már gépelés közben jönnek a találatok. Megnyitok egy terméket.

**Hanna:** (3) Most jön a Főzetkeverő: behúzok három hozzávalót, látszik, ahogy változik a szín és az ár. Elnevezem, és kosárba teszem.

**Zalán:** (4) Megyek a pénztárba, kitöltöm a szállítási adatokat, és bankkártyás fizetést választok. Átdob a Stripe-ra, itt a tesztkártya: 4242 4242 4242 4242, bármilyen jövőbeli dátum és CVC. Fizetés után visszajövünk, és a rendelés már fizetettként látszik.

**Boti:** (5) Belépek adminként. Itt a friss rendelés, átállítom a státuszát. A terméklistában helyben átírom egy ital árát és készletét.

**Ricsi:** (6) Végül írok egy új blogbejegyzést: félkövér szöveg, címsor, és jobb oldalt élőben látszik az eredmény. Közzéteszem, és már ott is van a blogon.

Vészterv: ha nincs net vagy leáll a MySQL, a backend a helyi JSON adatokkal fut tovább. A Stripe-hoz viszont net kell, ilyenkor utánvéttel rendelünk.

## 18 · Összegzés
**Előadó:** Zalán · ~30 mp

Összefoglalva: tíz hét alatt elkészült egy működő webáruház, az első kattintástól a kifizetett rendelésig. Van benne biztonságos fizetés, tranzakciós készletkezelés, 200 automatikus teszt, és az egész egy paranccsal elindul Dockerben.

Ha folytatnánk, a Főzetkeverőt bővítenénk új hozzávalókkal, ritkasági szintekkel és recept-mentéssel, és beállítanánk az automatikus tesztfuttatást GitHub Actionsszel, plusz böngészős végponttól végpontig teszteket.

Köszönjük a figyelmet! Ha van kérdés, szívesen válaszolunk.

---

# Ha kérdeznek

Rövid, 1–2 mondatos válaszok. Zárójelben, hogy kinek a témája.

**Miért ezüstben, egész számként tároljátok az árat? (Boti)**
Mert a tizedes törtekkel a számítógép pontatlanul számol, a 0,1 + 0,2 nem pontosan 0,3. Egész számokkal ilyen hiba nincs, aranyra csak kiíráskor váltunk.

**Mi az a tranzakció? (Boti)**
Több adatbázis-művelet egy csomagban: vagy mind lefut, vagy egyik sem. A rendelésnél emiatt nem maradhat félig elmentett, üres rendelés.

**Mi történik, ha ketten egyszerre veszik meg az utolsó üveget? (Boti / Zalán)**
A rendelés idejére zároljuk a termék sorát (SELECT … FOR UPDATE), így a második vásárlónak már az új, nulla készletet mutatja, és hibát kap.

**Miért kell a szerveren is ellenőrizni, ha a frontend már ellenőriz? (Ricsi / Zalán)**
A böngészőben a kódot bárki átírhatja vagy megkerülheti. A frontendes ellenőrzés csak kényelmi funkció, a valódi védelem a szerveren van.

**Mi a különbség a hash és a titkosítás között? Mi az a JWT? (Zalán)**
A titkosított adatot vissza lehet fejteni, a hash-t nem. Belépéskor a beírt jelszót is lehash-eljük, és a két hash-t hasonlítjuk össze. A JWT egy aláírt token, amiből a szerver tudja, ki küldte a kérést, és ha valaki belepiszkál, az aláírás már nem stimmel.

**A dokumentációban 43 teszt szerepel, a dián 200. Melyik a jó? (Zalán)**
Mindkettő igaz volt a maga idejében: a dokumentáció egy korábbi állapotot ír le. Azóta a végleges main ágon 120 backend- és 80 frontendteszt van, ezt futtattuk le.

**Mire használtátok az AI-t? (Zalán)**
Segédeszközként a kódíráshoz és az ötleteléshez. A feladatokat mi osztottuk ki, és minden kódot átnéztünk, teszteltünk, mielőtt bekerült.

**Miért Contextet használtatok? (Hanna)**
Hogy a belépett felhasználó és a kosár adatait ne kelljen komponensről komponensre továbbadogatni. Bármelyik komponens egy sorral eléri őket.

**Mi az a debounce a keresőben? (Ricsi)**
Gépelés közben a kereső kb. negyed másodpercet vár, és csak akkor küld kérést, ha egy pillanatra abbahagytad a gépelést. Így nem megy ki kérés minden billentyűre.

**Mi az a soft delete? (Boti)**
A törölt terméket nem töröljük ki, csak inaktívra állítjuk. A boltban már nem látszik, de a régi rendelésekben megmarad, mit vett valaki.
