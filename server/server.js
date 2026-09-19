// Potion Brewery - Express Webszerver (Zalán)
// Tailscale hálózatra és 0.0.0.0-ra bindolva
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Bővített CORS beállítás a Tailscale IP-khez és lokális frontendhez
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
    message: 'Potion Brewery API sikeresen elérhető a Tailscale hálózaton!',
    serverTime: new Date()
  });
});

// Szerver indítása 0.0.0.0 címen
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Potion Brewery Server] Elérhető: http://0.0.0.0:${PORT}`);
});
