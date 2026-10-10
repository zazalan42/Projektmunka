# Heti Beszámoló - 4. Hét (2026. Okt. 05 – Okt. 11)

## 📌 Heti Célkitűzés
A kézzel rajzolt főoldali vázlatok teljes körű megvalósítása: "Akció !!!!" banner, Blog kártya, Ajánlott Termékek blokk, valamint az élő, felugró keresőablak ("írd ide mit szeretnél").

## 👥 Csapattagok elvégzett feladatai

### Boti (Backend & Adatbázis)
- Megírta a termékek és termékképek összekapcsolását végző SQL JOIN lekérdezést (`db/products.js`).
- Csütörtökön elkészítette az SQL LIKE alapú kereső query-t név és leírás szerinti szűréssel.

### Hanna (Frontend)
- Elkészítette a főoldali `PromoBanner.jsx` bannert animált lángoló jelvénnyel.
- Megírta a `SearchModal.jsx` felugró keresőablakot a vázlatok szerinti elrendezésben.

### Ricsi (Frontend)
- Megvalósította a `BlogCard.jsx` és `FeaturedProducts.jsx` komponenseket a `Home.jsx` oldalon.
- Létrehozta az interaktív `ProductCard.jsx` kártyákat és bekötötte az élő keresési találatok listázását.

### Zalán (Backend & PM)
- Megírta a `GET /api/products` végpontot kategória szerinti szűréssel.
- Szombaton elkészítette a `GET /api/search` végpontot, amely a termékek mellett a mágikus blog cikkeket is átkutatja.

## 💡 Problémák és Megoldások
- **Túl sok keresési API hívás:** Gépelés közben minden betűnél hívta a szervert. Ricsi beépített egy 250ms-os késleltetést (debounce), ami drasztikusan lecsökkentette a szerverterhelést.

## 🎯 Következő heti tervek
- Kosár Drawer fiók elkészítése a jobb oldalról becsúszva.
- Fantasy valuta (arany és ezüst) számítása és megjelenítése a végösszegnél.
