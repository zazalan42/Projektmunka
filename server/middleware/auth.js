// Egyszerű JWT token hitelesítő middleware (Boti)
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'potion_brewery_secret_jwt_key_2026';

// Helyi fallback token feloldása (ha a kliens a szerver indulása előtt jelentkezett be)
function parseLocalToken(token) {
  if (!token || !token.startsWith('local-token-')) return null;
  const parts = token.split('-');
  const id = parseInt(parts[2], 10) || 2;
  if (id === 1) {
    return { id: 1, nev: 'Zalán Főfőző (Admin)', email: 'admin@potionbrewery.hu', szerepkor: 'admin' };
  }
  return { id, nev: 'Kalandor Béla', email: 'bela@kalandozok.hu', szerepkor: 'felhasznalo' };
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Nincs hozzáférési token mellékelve' });
  }

  const localUser = parseLocalToken(token);
  if (localUser) {
    req.user = localUser;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.error('[Auth Middleware] Érvénytelen token:', err.message);
      return res.status(403).json({ error: 'Érvénytelen vagy lejárt token' });
    }
    req.user = user;
    next();
  });
}

// Opcionális hitelesítés: ha van érvényes token, beállítja a req.user-t,
// ha nincs, vendégként is továbbengedi a kérést (pl. rendelés leadásakor)
function optionalAuthenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null;
    return next();
  }

  const localUser = parseLocalToken(token);
  if (localUser) {
    req.user = localUser;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    req.user = err ? null : user;
    next();
  });
}

module.exports = {
  authenticateToken,
  optionalAuthenticateToken,
  JWT_SECRET,
};
