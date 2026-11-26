// Kapcsolati űrlap API végpont (Zalán) - az üzenetet emailben továbbítja a bolt fiókjába
const express = require('express');
const router = express.Router();
const { createRateLimiter } = require('../utils/rateLimit');
const { validateContactMessage, buildContactMail } = require('../utils/contact');
const { getTransporter, getSender } = require('../utils/mailer');

// Spam ellen: IP címenként legfeljebb 5 elküldött üzenet óránként
const contactLimiter = createRateLimiter({ max: 5, ablakMs: 60 * 60 * 1000 });

// POST /api/contact - Üzenet küldése az alkimistáknak
router.post('/', async (req, res) => {
  const ipKulcs = String(req.ip);
  if (contactLimiter.isBlocked(ipKulcs)) {
    res.set('Retry-After', String(contactLimiter.retryAfterSec(ipKulcs)));
    return res.status(429).json({ error: 'Túl sok üzenetet küldtél, próbáld újra később!' });
  }

  const { adat, hiba } = validateContactMessage(req.body);
  if (hiba) {
    return res.status(400).json({ error: hiba });
  }

  let mailer;
  try {
    mailer = getTransporter();
  } catch (configErr) {
    console.warn('[Email nincs beállítva]:', configErr.message);
    return res.status(503).json({ error: 'Az üzenetküldés jelenleg nem elérhető, írj nekünk közvetlenül emailben!' });
  }

  // A küldés előtt számolunk, különben a párhuzamosan érkező kérések mind átjutnának a korláton
  contactLimiter.fail(ipKulcs);
  try {
    const cimzett = process.env.CONTACT_TO || getSender();
    await mailer.sendMail(buildContactMail(adat, { from: getSender(), to: cimzett }));
    res.status(201).json({ message: 'Üzenet elküldve!' });
  } catch (err) {
    console.error('[Hiba - POST /api/contact]:', err.message);
    res.status(502).json({ error: 'Nem sikerült elküldeni az üzenetet, próbáld újra később!' });
  }
});

module.exports = router;
