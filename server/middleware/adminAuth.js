// Admin jogosultság-ellenőrző middleware (Zalán)
const { findUserById } = require('../db/users');

async function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Bejelentkezés szükséges!' });
  }

  // Szerepkör ellenőrzése az adatbázisból: a token 7 napig él, így egy visszaminősített
  // vagy törölt admin régi tokenje se adjon jogot
  try {
    const user = await findUserById(req.user.id);
    if (!user || user.szerepkor !== 'admin') {
      return res.status(403).json({
        error: 'Hozzáférés megtagadva! Ehhez a művelethez Alkimista Mester (Admin) rang szükséges.'
      });
    }
  } catch (err) {
    console.error('[Admin Auth Hiba]:', err.message);
    return res.status(500).json({ error: 'Szerverhiba a jogosultság ellenőrzésekor' });
  }

  next();
}

module.exports = {
  requireAdmin
};
