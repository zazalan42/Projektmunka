# Heti Beszámoló - 6. Hét (2026. Okt. 19 – Okt. 25)

## 📌 Heti Célkitűzés
A vásárlási folyamat lezárása: Pénztár (Checkout) űrlap, fantasy birodalmi szállítási címzés, atomi adatbázis tranzakció a rendelés mentésére és készletcsökkentésre, rendelés-visszaigazoló oldal és a felhasználói rendeléstörténet nézet.

## 👥 Csapattagok elvégzett feladatai

### Boti (Backend & Adatbázis)
- Megírta a tranzakciókezelést (`START TRANSACTION`, `COMMIT`, `ROLLBACK`), amely egy lépésben menti a rendelést, beszúrja a tételeket, levonja a készletet és üríti a kosarat.
- Csütörtökön elkészítette a rendelési tételek részletes összekapcsolását a felhasználói előzményekhez.

### Hanna (Frontend)
- Megtervezte a `Checkout.jsx` űrlapot a fantasy birodalmi tartományokkal és holló-postás megjegyzésekkel.
- Elkészítette az `OrderSuccess.jsx` köszönő oldalt animációval és rendelésszámmal.

### Ricsi (Frontend)
- Kiegészítette a pénztárat a rendelési összegző és megerősítő nézettel.
- Megépítette a `MyOrders.jsx` oldalt, ahol a kalandorok áttekinthetik az összes korábbi rendelésüket és azok állapotát.

### Zalán (Backend & PM)
- Elkészítette a `POST /api/orders` végpontot a rendelések leadására.
- Szombaton megírta a `GET /api/orders/my-orders` végpontot.

## 💡 Problémák és Megoldások
- **Tranzakciós versenyhelyzet:** Ha egyszerre két kalandor akarná megvenni az utolsó palack sárkányvért, a tranzakciós rollback megvédi az adatbázist a negatív készletektől.

## 🎯 Következő heti tervek
- Adminisztrációs felület (`/admin`) kialakítása `szerepkor === 'admin'` védelemmel.
- Varázsitalok kezelése (ár- és készletmódosítás, új poti felvétele).
- Rendeléskezelő táblázat a státuszok átállítására.
