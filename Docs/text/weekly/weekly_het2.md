# Heti Beszámoló - 2. Hét (2026. Szept. 21 – Szept. 27)

## 📌 Heti Célkitűzés
A backend és az adatbázis összekötése `mysql2` connection pool segítségével, a kezdeti tesztadatok seedelése, valamint a navigációs elemek (Navbar, Drawer és Footer) megrajzolása.

## 👥 Csapattagok elvégzett feladatai

### Boti (Backend & Adatbázis)
- Összeállította a `seeds.sql` fájlt 4 kategóriával és 9 fantasy varázsitallal (Health Potion, Mana Elixír, Tűzállóság Olaja, Sárkányvér Nektár stb.).
- Csütörtök hajnalban (04:20-kor! ☕) megírta az `init-db.js` szkriptet, amivel egyetlen paranccsal inicializálható és újratölthető a teljes adatbázis.

### Hanna (Frontend)
- Lenyűgöző Navbar komponenst készített lucide ikonokkal (Hamburger, Kereső, Kosár számlálóval, Profil).
- Csütörtökön megírta a lábléc (Footer) komponenst a projektmunka és konzulensi adatok feltüntetésével.

### Ricsi (Frontend)
- Elkészítette az oldalról becsúszó `SideMenu.jsx` Drawer komponenst sötét overlay-jel és 'X' bezáró gombbal.
- Pénteken dinamikussá tette a menüt: a "Termékek" fül lenyithatóvá vált az alkategóriákkal és animációval.

### Zalán (Backend & PM)
- Szerda hajnalban (szintén 04:20-kor 🧙‍♂️) megírta a `db.js` kapcsolati pool modult környezeti változók kezelésével.
- Szombaton elkészítette a `GET /api/categories` végpontot, amely kiszolgálja az elérhető poti kategóriákat.

## 💡 Problémák és Megoldások
- **MySQL Auth plugin hiba:** A MySQL 8 alapértelmezett hitelesítése néha problémás a régebbi kliensekkel, ezért egyszerű jelszókezelést alkalmaztunk.
- **Drawer bezáródás:** Amikor a felhasználó a menün kívülre kattint, az overlay azonnal bezárja a fiókot, ezt egy tiszta click handlerrel oldottuk meg.

## 🎯 Következő heti tervek
- Felhasználói regisztráció és bejelentkezés (Auth) megvalósítása.
- JWT token alapú munkamenet-kezelés.
- Profil lenyíló ablak befejezése mindkét állapotban (vendég vs bejelentkezett).
