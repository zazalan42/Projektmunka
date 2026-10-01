// Egyszerű JWT token hitelesítő middleware (Boti)
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'potion_brewery_secret_jwt_key_2026';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  // Várható formátum: Bearer <TOKEN>
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Nincs hozzáférési token mellékelve' });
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

module.exports = {
  authenticateToken,
  JWT_SECRET
};
