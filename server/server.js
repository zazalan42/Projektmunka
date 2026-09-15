// Potion Brewery - Express Webszerver (Zalán)
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware-ek beállítása
app.use(cors());
app.use(express.json());

// Egyszerű teszt / healthcheck végpont
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Potion Brewery API sikeresen fut!',
    timestamp: new Date()
  });
});

// Szerver indítása
app.listen(PORT, () => {
  console.log(`[Potion Brewery Server] Fut a http://localhost:${PORT} címen`);
});
