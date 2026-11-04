// Potion Brewery - Express Webszerver (Végleges verzió)
const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS beállítása
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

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

// Szerver indítása 0.0.0.0-ra kötve
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Potion Brewery Server] Elérhető a http://0.0.0.0:${PORT} porton`);
});
