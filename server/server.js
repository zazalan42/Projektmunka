// Potion Brewery - Express Webszerver (Végleges verzió)
const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Ne áruljuk el a válaszfejlécben, hogy Express fut
app.disable('x-powered-by');

// Alap biztonsági fejlécek minden válaszra (az API JSON-t ad, keretbe ágyazni nem kell)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
});

// CORS beállítása: csak a kliens címéről (CLIENT_URL, ill. CORS_ORIGIN vesszővel elválasztva) és a helyi Vite szerverről
const engedettOriginek = [
  ...String(process.env.CORS_ORIGIN || process.env.CLIENT_URL || '').split(','),
  'http://localhost:5173',
  'http://127.0.0.1:5173',
].map((o) => o.trim()).filter(Boolean);

app.use(cors({
  origin: engedettOriginek,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Stripe webhook: a nyers törzs kell az aláírás ellenőrzéséhez, ezért a JSON feldolgozás előtt kötjük be
app.use('/api/stripe', require('./routes/stripeWebhook'));

// A blog Markdown szövege nagyobb lehet a 100kb-os alapértéknél
app.use(express.json({ limit: '1mb' }));

// Feltöltött képek mappája: indulásnál létrehozzuk, és kiszolgáljuk
const uploadsDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir, {
  // A böngésző ne találgassa a fájl típusát (így egy rejtett HTML/script sem fut le)
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
  }
}));

// Egészségellenőrző végpont
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Potion Brewery API sikeresen fut a Tailscale hálózaton!',
    serverTime: new Date()
  });
});

// Útvonal modulok bekötése
app.use('/api/categories', require('./routes/categories'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/search', require('./routes/search'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/blog', require('./routes/blog'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/contact', require('./routes/contact'));

// Ismeretlen API útvonal
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Nincs ilyen végpont.' });
});

// Központi hibakezelő: hibás JSON törzsre 400, minden másra általános 500 (a stack trace nem kerül a válaszba)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Hibás JSON formátum a kérésben.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'A kérés túl nagy.' });
  }
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ error: 'Hibás kérés.' });
  }
  console.error('[Szerver Hiba]:', err);
  res.status(500).json({ error: 'Szerverhiba történt.' });
});

// Szerver indítása 0.0.0.0-ra kötve
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Potion Brewery Server] Elérhető a http://0.0.0.0:${PORT} porton`);
});
