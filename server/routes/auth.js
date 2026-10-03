// Felhasználó hitelesítés útvonalak (Zalán) - Loginnal és /me lekéréssel bővítve
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { findUserByEmail, findUserById, createUser } = require('../db/users');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');

// POST /api/auth/register - Új regisztráció
router.post('/register', async (req, res) => {
  const { nev, email, jelszo, telefon } = req.body;

  if (!nev || !email || !jelszo) {
    return res.status(400).json({ error: 'Név, email és jelszó kötelező!' });
  }

  try {
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'Ezzel az email címmel már regisztráltak!' });
    }

    const salt = await bcrypt.genSalt(10);
    const jelszoHash = await bcrypt.hash(jelszo, salt);
    const userId = await createUser(nev, email, jelszoHash, telefon, 'felhasznalo');

    res.status(201).json({ message: 'Sikeres regisztráció!', userId });
  } catch (err) {
    console.error('[Hiba - Register]:', err);
    res.status(500).json({ error: 'Szerverhiba a regisztráció során.' });
  }
});

// POST /api/auth/login - Belépés
router.post('/login', async (req, res) => {
  const { email, jelszo } = req.body;

  if (!email || !jelszo) {
    return res.status(400).json({ error: 'Kérlek add meg az emailed és jelszavad!' });
  }

  try {
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Hibás email cím vagy jelszó!' });
    }

    // Jelszó ellenőrzése
    const isMatch = await bcrypt.compare(jelszo, user.jelszo_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Hibás email cím vagy jelszó!' });
    }

    // JWT token generálása 7 napos lejárattal
    const payload = {
      id: user.id,
      nev: user.nev,
      email: user.email,
      szerepkor: user.szerepkor
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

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
