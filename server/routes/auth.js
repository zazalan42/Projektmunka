// Felhasználó hitelesítés útvonalak (Zalán) - Loginnal és /me lekéréssel bővítve
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { findUserByEmail, findUserById, createUser } = require('../db/users');
const { authenticateToken, signToken } = require('../middleware/auth');
const { createRateLimiter } = require('../utils/rateLimit');
const { cleanString, isValidEmail } = require('../utils/validate');

// Jelszó találgatás elleni védelem: IP + email páronként 10, IP címenként 50 hibás próbálkozás / 15 perc
const loginLimiter = createRateLimiter({ max: 10, ablakMs: 15 * 60 * 1000 });
const ipLimiter = createRateLimiter({ max: 50, ablakMs: 15 * 60 * 1000 });

// Nem létező felhasználónál is lefuttatunk egy összehasonlítást, így a válaszidőből nem derül ki, létezik-e az email
const DUMMY_HASH = bcrypt.hashSync('nem-letezo-felhasznalo', 10);

// POST /api/auth/register - Új regisztráció
router.post('/register', async (req, res) => {
  const { jelszo } = req.body || {};
  const nev = cleanString(req.body?.nev, 100);
  const email = cleanString(req.body?.email, 150);
  const telefon = cleanString(req.body?.telefon, 30, { kotelezo: false });

  if (!nev || !email || !jelszo) {
    return res.status(400).json({ error: 'Név, email és jelszó kötelező!' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Érvénytelen email cím!' });
  }
  // A bcrypt csak az első 72 bájtot veszi figyelembe
  if (typeof jelszo !== 'string' || jelszo.length < 6 || Buffer.byteLength(jelszo) > 72) {
    return res.status(400).json({ error: 'A jelszó 6 és 72 karakter közötti legyen!' });
  }
  if (telefon === null) {
    return res.status(400).json({ error: 'Érvénytelen telefonszám!' });
  }

  try {
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'Ezzel az email címmel már regisztráltak!' });
    }

    const jelszoHash = await bcrypt.hash(jelszo, 10);
    // A szerepkör mindig 'felhasznalo', a kérésben küldött értéket figyelmen kívül hagyjuk
    const userId = await createUser(nev, email.toLowerCase(), jelszoHash, telefon || null, 'felhasznalo');

    res.status(201).json({ message: 'Sikeres regisztráció!', userId });
  } catch (err) {
    // Két egyidejű regisztráció ugyanazzal az email címmel
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ezzel az email címmel már regisztráltak!' });
    }
    console.error('[Hiba - Register]:', err);
    res.status(500).json({ error: 'Szerverhiba a regisztráció során.' });
  }
});

// POST /api/auth/login - Belépés
router.post('/login', async (req, res) => {
  const { email, jelszo } = req.body || {};

  if (typeof email !== 'string' || typeof jelszo !== 'string' || !email.trim() || !jelszo) {
    return res.status(400).json({ error: 'Kérlek add meg az emailed és jelszavad!' });
  }
  if (email.length > 150 || jelszo.length > 200) {
    return res.status(401).json({ error: 'Hibás email cím vagy jelszó!' });
  }

  const ipKulcs = String(req.ip);
  const kulcs = ipKulcs + '|' + email.trim().toLowerCase();
  if (loginLimiter.isBlocked(kulcs) || ipLimiter.isBlocked(ipKulcs)) {
    const varakozas = Math.max(loginLimiter.retryAfterSec(kulcs), ipLimiter.retryAfterSec(ipKulcs));
    res.set('Retry-After', String(varakozas));
    return res.status(429).json({ error: 'Túl sok sikertelen próbálkozás, próbáld újra később!' });
  }

  try {
    const user = await findUserByEmail(email);
    const isMatch = await bcrypt.compare(jelszo, user ? user.jelszo_hash : DUMMY_HASH);
    if (!user || !isMatch) {
      loginLimiter.fail(kulcs);
      ipLimiter.fail(ipKulcs);
      return res.status(401).json({ error: 'Hibás email cím vagy jelszó!' });
    }
    loginLimiter.reset(kulcs);

    // JWT token generálása 7 napos lejárattal
    const payload = {
      id: user.id,
      nev: user.nev,
      email: user.email,
      szerepkor: user.szerepkor
    };

    const token = signToken(payload);

    res.json({
      message: 'Sikeres bejelentkezés!',
      token,
      user: payload
    });
  } catch (err) {
    console.error('[Hiba - Login]:', err);
    res.status(500).json({ error: 'Szerverhiba a bejelentkezés során.' });
  }
});

// GET /api/auth/me - Bejelentkezett felhasználó adatainak lekérése
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'Felhasználó nem található' });
    }
    res.json(user);
  } catch (err) {
    console.error('[Hiba - Auth /me]:', err);
    res.status(500).json({ error: 'Hiba a profil adatok lekérésekor' });
  }
});

module.exports = router;
