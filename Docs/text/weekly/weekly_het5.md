# Heti Beszámoló - 5. Hét (2026. Okt. 12 – Okt. 18)

## 📌 Heti Célkitűzés
A webshop kosár funkciójának kialakítása slide-in fiókként, a tételek kezelése (darabszám növelés/csökkentés/törlés), valamint a fantasy valuta (10 ezüst = 1 arany) formázása és számítása a vázlatok alapján ("Végösszeg: 31 arany 2 ezüst").

## 👥 Csapattagok elvégzett feladatai

### Boti (Backend & Adatbázis)
- Megírta a kosár tételeket kezelő adatbázis függvényeket (`db/cart.js`).
- Csütörtökön kiegészítette a logikát szerveroldali készlet- és árellenőrzéssel, hogy senki ne tehessen több potit a kosárba, mint amennyi van a raktárban.

### Hanna (Frontend)
- Megépítette a jobb oldalról becsúszó `CartDrawer.jsx` panelt.
- Létrehozta a `CartContext.jsx`-et és bekötötte az élő darabszám-jelvényt (badge) a fejléc kosár ikonjára.

### Ricsi (Frontend)
- Elkészítette a `CartItemList.jsx` komponenst (+/- gombokkal és kuka ikonnal a törléshez).
- Megírta a kliensoldali fantasy valuta segédfüggvényt (`utils/currency.js`), és megjelenítette a pontos végösszeget a rendelés gomb felett.

### Zalán (Backend & PM)
- Megírta a teljes kosár REST API-t (`GET`, `POST`, `PUT`, `DELETE /api/cart`).
- Szombaton elkészítette a szerveroldali pénznem-konverziós segédfüggvényt.

## 💡 Problémák és Megoldások
- **Vendég kosár vs Felhasználói kosár:** Ha valaki még nem lépett be, `localStorage`-ba mentjük a kosarát; belépés után a szerver adatbázisából töltődik be a kosár állapota.

## 🎯 Következő heti tervek
- Checkout (Pénztár) oldal és szállítási űrlap megvalósítása.
- Atomi rendelési tranzakció mentése az adatbázisba.
- Saját korábbi rendelések listázása a profilból.
