// Potion Brewery - Express Webszerver (Végleges verzió)
const express = require('express');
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

app.use(express.json());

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
app.use('/api/admin', require('./routes/admin'));

// Szerver indítása 0.0.0.0-ra kötve
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Potion Brewery Server] Elérhető a http://0.0.0.0:${PORT} porton`);
});
