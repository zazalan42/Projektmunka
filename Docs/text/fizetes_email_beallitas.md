# Kártyás fizetés, kapcsolati űrlap és számla küldés – beállítás

Ez a dokumentum leírja, hogyan működik a kártyás fizetés (Stripe, teszt mód), a kapcsolati űrlap levélküldése és a rendelés utáni számla email, illetve mit kell beállítani hozzájuk helyben és a szerveren.

## 1. Mit csinálnak a funkciók?

### Kártyás fizetés (Stripe, teszt mód)
- A pénztárban **bankkártya** választásakor a szerver létrehoz egy Stripe Checkout munkamenetet, és a vásárló a Stripe fizetőoldalára kerül.
- Fizetés után a rendelés **kétféleképpen** lesz kifizetett:
  1. **Webhook:** a Stripe közvetlenül szól a szervernek (`POST /api/stripe/webhook`). Ez akkor is működik, ha a vásárló fizetés után bezárja a böngészőt.
  2. **Visszatérő oldal:** a `/rendeles-sikeres` oldal rákérdez a Stripe-nál (`POST /api/orders/:id/confirm-payment`).
- Ha a fizetőoldal lejár (alapból 24 óra), a webhook **törli a rendelést**, és a készlet visszakerül.
- A Stripe forintban **legalább 175 Ft-ot** terhel, ez **18 ezüst**. Ennél kisebb kártyás rendelésnél a szerver érthető hibaüzenetet ad (válassz utánvétet).
- Csak **teszt kulcs** (`sk_test_...`) engedélyezett, éles kulccsal a szerver nem indít fizetést.

### Kapcsolati űrlap
- A Kapcsolat oldal űrlapja a `POST /api/contact` végpontra küld.
- Az üzenet a `CONTACT_TO` címre érkezik. A levél **Reply-To** címe a vásárló, így a levelezőben a Válasz gomb közvetlenül neki válaszol.
- Spam ellen IP címenként óránként legfeljebb 5 üzenet küldhető.

### Számla email
- **Kártyás rendelésnél:** a fizetés megerősítése után megy ki (webhook vagy visszatérő oldal, de csak **egyszer**).
- **Utánvétnél:** a rendelés leadásakor rögtön megy ki („fizetendő átvételkor” megjegyzéssel).
- A pénztárban megadott email címre megy. Ha a cím **nem valódi** (hibás formátum, vagy a domainje nem fogad levelet – DNS ellenőrzés), a számla **nem megy ki**, a rendelés ettől még rendben van.
- Tartalma: rendelésszám, dátum, fizetési mód, szállítási és számlázási cím, tételek (arany/ezüst és Ft), végösszeg.
- Ez rendelés visszaigazolás számla formában, **nem hivatalos (NAV-os) számla**.

## 2. Környezeti változók (`.env`)

A projekt gyökerében lévő `.env` fájlba (minta: `.env.example`). A `.env` nincs verziókezelve, kulcs és jelszó **soha nem kerülhet a kódba vagy a GitHubra**.

```
# Stripe
STRIPE_API_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Levélküldés (Brevo SMTP)
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=xxxx@smtp-brevo.com
SMTP_PASS=<Brevo SMTP kulcs>
MAIL_FROM=info.potionpoint@gmail.com
CONTACT_TO=info.potionpoint@gmail.com
```

| Változó | Mire való |
|---|---|
| `STRIPE_API_KEY` | Stripe teszt kulcs (Stripe Dashboard → Developers → API keys) |
| `STRIPE_WEBHOOK_SECRET` | A webhook aláírás ellenőrzéséhez (lásd 4. pont) |
| `SMTP_USER`, `SMTP_PASS` | Brevo SMTP belépési név és kulcs |
| `MAIL_FROM` | A levelek feladója, a Brevóban **ellenőrzött** küldő cím |
| `CONTACT_TO` | Ide érkeznek az űrlap üzenetei (olyan postafiók legyen, amit olvasunk) |

A `docker-compose.yml` ezeket a változókat továbbadja a backend konténernek.

## 3. Brevo beállítása (levélküldés)

1. Regisztráció: https://www.brevo.com (ingyenes, napi 300 email).
2. **Settings → Senders, Domains & Dedicated IPs → Senders:** a küldő cím (`MAIL_FROM`) hozzáadása és megerősítése (a Brevo erre a címre küld egy megerősítő linket/kódot).
3. **Settings → SMTP & API → SMTP:** *Generate a new SMTP key*. Itt látszik az SMTP belépési név is (`...@smtp-brevo.com`). A kulcs csak egyszer jelenik meg.
4. Az értékek beírása a `.env` fájlba, majd a szerver újraindítása.

**Megjegyzés:** ingyenes (pl. @gmail.com) feladó címmel a levelek kerülhetnek a spam mappába, mert a domain nincs a Brevónál hitelesítve. Saját domainnel ez megoldható.

Ha egy kulcs kiszivárog: Brevóban új kulcsot generálunk, a régit töröljük, és frissítjük a `.env`-et.

## 4. Stripe webhook beállítása

### Helyben (fejlesztés)
A Stripe nem éri el a `localhost`-ot, ezért a **Stripe CLI** továbbítja az eseményeket.

1. Telepítés: `winget install Stripe.StripeCli`
2. A webhook titok lekérése (a `.env`-be kerül `STRIPE_WEBHOOK_SECRET` néven):
   ```
   stripe listen --api-key sk_test_... --print-secret
   ```
3. Továbbítás indítása (amíg fut, működik a webhook):
   ```
   stripe listen --api-key sk_test_... --forward-to localhost:5000/api/stripe/webhook --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.expired
   ```

### Szerveren (éles/teszt deployment)
1. Stripe Dashboard → **Developers → Webhooks → Add endpoint**
2. Endpoint URL: `http://<szerver címe>:5000/api/stripe/webhook`
3. Események: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`
4. A létrejött **Signing secret** (`whsec_...`) a szerver `.env` fájljába kerül `STRIPE_WEBHOOK_SECRET` néven.

**Fontos:** a Stripe csak **internetről elérhető** címre tud webhookot küldeni. A Tailscale cím (`100.x.x.x`) kívülről nem érhető el, ilyenkor a fizetést csak a visszatérő oldal erősíti meg (ez is működik, csak ha a vásárló bezárja a lapot, a rendelés fizetetlen marad).

A helyi CLI-s webhook titok **nem** használható a szerveren, ott a Dashboardon létrehozott titok kell.

## 5. Futtatás helyben (MySQL nélkül is)

Ha nem fut MySQL, a szerver a `server/db/local-store.json` fájlt használja. A tesztelés során ide kerülnek a próbarendelések – **ezt a fájlt ne commitoljuk** tesztadatokkal.

```
cd server
npm install
node --env-file=../.env server.js

cd client
npm install
npm run dev
```

Helyben a `.env`-ben lévő `CLIENT_URL` értéke legyen `http://localhost:5173` (vagy indításkor felülírható: `CLIENT_URL=http://localhost:5173 node --env-file=../.env server.js`).

## 6. Tesztelés

- **Kapcsolati űrlap:** Kapcsolat oldal → üzenet küldése → megérkezik a `CONTACT_TO` címre.
- **Számla, utánvét:** rendelés saját email címmel, utánvéttel → a számla pár másodpercen belül megérkezik.
- **Kártyás fizetés + számla:** legalább 18 ezüst értékű rendelés, bankkártya, teszt kártya:
  - Kártyaszám: `4242 4242 4242 4242`
  - Lejárat: bármely jövőbeli dátum (pl. `12/34`)
  - CVC: bármely 3 számjegy
- Ha valami nem jön meg: spam mappa, Brevo → Transactional → Logs, illetve a szerver naplója (`[Számla]`, `[Stripe webhook]` sorok).

Automata tesztek: `cd server && npm test`
