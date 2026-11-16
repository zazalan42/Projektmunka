// Egyszerű JWT token hitelesítő middleware (Boti)
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Nincs beégetett titok: ha hiányzik a JWT_SECRET, indulásonként véletlen kulcsot generálunk
// (ilyenkor a szerver újraindítása után mindenkinek újra be kell jelentkeznie)
let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.warn('[Auth] Hiányzik a JWT_SECRET környezeti változó, ideiglenes véletlen kulcs készül.');
  JWT_SECRET = crypto.randomBytes(48).toString('hex');
}

const JWT_ALGORITMUS = 'HS256';
const JWT_LEJARAT = '7d';

// Token készítése a bejelentkezett felhasználónak
function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { algorithm: JWT_ALGORITMUS, expiresIn: JWT_LEJARAT });
}

// Token ellenőrzése: csak a saját algoritmusunkat fogadjuk el, és kell benne felhasználó azonosító
function verifyToken(token) {
  const user = jwt.verify(token, JWT_SECRET, { algorithms: [JWT_ALGORITMUS] });
  if (!user || !Number.isInteger(user.id)) {
    throw new Error('Hiányzó felhasználó azonosító a tokenben');
  }
  return user;
}

function getBearerToken(req) {
  const authHeader = req.headers['authorization'];
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim() || null;
}

function authenticateToken(req, res, next) {
  const token = getBearerToken(req);

  if (!token) {
    return res.status(401).json({ error: 'Nincs hozzáférési token mellékelve' });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Érvénytelen vagy lejárt token' });
  }
}

// Opcionális hitelesítés: ha van érvényes token, beállítja a req.user-t,
// ha nincs, vendégként is továbbengedi a kérést (pl. rendelés leadásakor)
function optionalAuthenticateToken(req, res, next) {
  const token = getBearerToken(req);

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    req.user = verifyToken(token);
  } catch (err) {
    req.user = null;
  }
  next();
}

module.exports = {
  authenticateToken,
  optionalAuthenticateToken,
  signToken,
};
