# Heti Beszámoló - 3. Hét (2026. Szept. 28 – Okt. 04)

## 📌 Heti Célkitűzés
Felhasználókezelés (Authentication & Authorization): regisztráció jelszó-hasheléssel (`bcryptjs`), bejelentkezés JWT tokennel, React `AuthContext` és a profil kezelőfelületének kialakítása.

## 👥 Csapattagok elvégzett feladatai

### Boti (Backend & Adatbázis)
- Létrehozta a felhasználói lekérdező modult (`db/users.js`) email és ID alapú keresésekkel.
- Megírta az `authenticateToken` middleware-t a védett végpontok ellenőrzéséhez.

### Hanna (Frontend)
- Megtervezte és lekódolta a `LoginModal.jsx` felugró ablakot a jegyzetfüzet vázlatának megfelelően ("Szia, Ismeretlen!").
- Létrehozta az `AuthContext.jsx`-et, amely tárolja a bejelentkezett felhasználó adatait és szinkronizál a `localStorage`-dzsal.

### Ricsi (Frontend)
- Elkészítette a `RegisterModal.jsx` űrlapot kliensoldali jelszóhossz- és email-validációval.
- Megírta a `ProfileDropdown.jsx` komponenst, amely bejelentkezve üdvözli a felhasználót ("Szia, Zalán!"), és lehetőséget ad kijelentkezésre, valamint a rendelések elérésére.

### Zalán (Backend & PM)
- Megírta a `POST /api/auth/register` végpontot bcrypt sózással és hasheléssel.
- Szombaton befejezte a `POST /api/auth/login` és `GET /api/auth/me` végpontokat token-kiszolgálással.

## 💡 Problémák és Megoldások
- **Token perzisztencia:** Oldalfrissítés után a React elfelejtette a usert. Megoldottuk egy egyszerű `useEffect` hívással az `AuthContext`-ben, ami ellenőrzi a `localStorage`-ban lévő tokent.

## 🎯 Következő heti tervek
- Főoldali kiemelt elemek megvalósítása: Akció banner, Blog kártya, Ajánlott termékek doboz.
- Élő kereső modal elkészítése termékekre és blogbejegyzésekre.
