# Heti Beszámoló - 1. Hét (2026. Szept. 14 – Szept. 20)

## 📌 Heti Célkitűzés
A fejlesztési környezet, a repó architektúra, a tiszta git ágkezelés és a konténerizáció megalapozása. A frontend és a backend alapjainak elindítása külön könyvtárakban (`client/` és `server/`), valamint a kezdeti adatbázis táblák definiálása.

## 👥 Csapattagok elvégzett feladatai

### Hanna (Frontend)
- Inicializálta a React projektet Vite-tel (`client/`).
- Beállította a könyvtárszerkezetet és a `vite.config.js`-t.
- Második körben integrálta a `react-router-dom` könyvtárat az útvonalak kezelésére.

### Ricsi (Frontend)
- Összerakta a Fantasy témához illeszkedő globális CSS változókat (`styles/global.css`): arany, ezüst és sötét lila árnyalatok.
- Elkészítette az alapértelmezett, reszponzív keretet adó `Layout.jsx` komponenst.

### Boti (Backend & Adatbázis)
- Megírta az első `schema.sql` fájlt a `felhasznalok`, `kategoriak`, `termekek` és `termekkepek` táblákkal.
- Csütörtökön kiegészítette a sémát a `kosar_tetelek`, `rendelesek`, `rendeles_tetelek` és `ertekelesek` táblákkal a relációs tervünknek megfelelően.

### Zalán (Backend & PM)
- Inicializálta az Express szervert (`package.json`, `server.js`) és létrehozta a `/api/health` végpontot.
- Szombaton összeállította a `docker-compose.yml` állományt (MySQL 8.0, Node.js és React konténerek) és 0.0.0.0-ra bindolta a szervert a Tailscale hálózathoz.

## 💡 Problémák és Megoldások
- **CORS hiba:** Eleinte a lokális React nem tudott beszélni az 5000-es porton futó backenddel, de a `cors` csomag konfigurálásával megoldottuk.
- **Portütközések elkerülése:** Figyeltünk rá, hogy az `archserver`-en már futó 3000-es és 4000-es portokat ne bántsuk, így a frontend az 5173-as, a backend az 5000-es, a MySQL pedig a 3306-os portot kapta.

## 🎯 Következő heti tervek
- Adatbázis kapcsolat kiépítése a backendből (`db.js`).
- Kezdeti varázsital tesztadatok feltöltése (`seeds.sql`).
- Fejléc (Navbar) és oldalsó kategória menü (SideMenu) komponensek elkészítése.
