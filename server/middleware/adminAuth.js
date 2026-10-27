// Admin jogosultság-ellenőrző middleware (Zalán)
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Bejelentkezés szükséges!' });
  }

  // Szerepkör ellenőrzése
  if (req.user.szerepkor !== 'admin') {
    return res.status(403).json({ 
      error: 'Hozzáférés megtagadva! Ehhez a művelethez Alkimista Mester (Admin) rang szükséges.' 
    });
  }

  next();
}

module.exports = {
  requireAdmin
};
