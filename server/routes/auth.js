// Felhasználó hitelesítés útvonalak (Zalán)
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { findUserByEmail, createUser } = require('../db/users');

// POST /api/auth/register - Új varázsló / vásárló regisztrációja
router.post('/register', async (req, res) => {
  const { nev, email, jelszo, telefon } = req.body;

  if (!nev || !email || !jelszo) {
    return res.status(400).json({ error: 'Név, email és jelszó megadása kötelező!' });
  }

  try {
    // Ellenőrizzük, létezik-e már a felhasználó
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'Ezzel az email címmel már regisztráltak!' });
    }

    // Jelszó hashelése bcrypt segítségével
    const salt = await bcrypt.genSalt(10);
    const jelszoHash = await bcrypt.hash(jelszo, salt);

    const userId = await createUser(nev, email, jelszoHash, telefon, 'felhasznalo');

    res.status(201).json({
      message: 'Sikeres regisztráció! Most már bejelentkezhetsz.',
      userId
    });
  } catch (err) {
    console.error('[Hiba - Register]:', err);
    res.status(500).json({ error: 'Hiba történt a regisztráció során.' });
  }
});

module.exports = router;
