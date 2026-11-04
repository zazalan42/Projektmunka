// Rendelések API végpontok (Zalán) - Saját rendelések lekérdezésével
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const Stripe = require('stripe');
const {
  createOrderTransaction, getOrdersByUserId, getOrderItemsWithPrices,
  setStripeSession, getOrderById, markOrderPaid
} = require('../db/orders');
const { buildStripeLineItems, isSessionPaidForOrder, isTestKey } = require('../utils/payment');

// A Stripe kliens csak használatkor jön létre, így kulcs nélkül is elindul a szerver
function getStripe() {
  if (!process.env.STRIPE_API_KEY) {
    throw new Error('Hiányzik a STRIPE_API_KEY beállítás');
  }
  // Csak teszt kulcs használható, éles kulccsal valódi pénzt terhelnénk
  if (!isTestKey(process.env.STRIPE_API_KEY)) {
    throw new Error('A STRIPE_API_KEY nem teszt kulcs (sk_test_ vagy rk_test_), a használata le van tiltva');
  }
  return new Stripe(process.env.STRIPE_API_KEY);
}

// POST /api/orders - Rendelés leadása
router.post('/', authenticateToken, async (req, res) => {
  const { szallitasiCim, szamlazasiCim, items, vegosszeg, fizetesiMod = 'utanvet' } = req.body;

  if (!szallitasiCim || !items || items.length === 0) {
    return res.status(400).json({ error: 'Szállítási cím és tételek szükségesek!' });
  }

  if (fizetesiMod !== 'utanvet' && fizetesiMod !== 'bankkartya') {
    return res.status(400).json({ error: 'Ismeretlen fizetési mód.' });
  }

  try {
    const orderId = await createOrderTransaction(
      req.user.id,
      szallitasiCim,
      szamlazasiCim || szallitasiCim,
      items,
      vegosszeg,
      fizetesiMod
    );

    if (fizetesiMod === 'utanvet') {
      return res.status(201).json({ message: 'Rendelés rögzítve!', orderId });
    }

    // Bankkártyás fizetés: Stripe Checkout oldal létrehozása (teszt mód)
    try {
      const stripe = getStripe();
      const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
      const tetelek = await getOrderItemsWithPrices(orderId);

      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: buildStripeLineItems(tetelek),
        success_url: `${clientUrl}/rendeles-sikeres?order=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${clientUrl}/checkout`,
        client_reference_id: String(orderId),
        metadata: { order_id: String(orderId) }
      });

      await setStripeSession(orderId, session.id);
      return res.status(201).json({ orderId, checkoutUrl: session.url });
    } catch (stripeErr) {
      console.error('[Hiba - Stripe munkamenet]:', stripeErr.message);
      return res.status(500).json({ error: 'A bankkártyás fizetés most nem érhető el, válaszd az átvételkori fizetést.' });
    }
  } catch (err) {
    console.error('[Hiba - POST /api/orders]:', err);
    res.status(500).json({ error: 'Hiba a rendelés tranzakció során.' });
  }
});

// GET /api/orders/my-orders - Saját korábbi rendelések listázása
router.get('/my-orders', authenticateToken, async (req, res) => {
  try {
    const orders = await getOrdersByUserId(req.user.id);
    res.json(orders);
  } catch (err) {
    console.error('[Hiba - GET /api/orders/my-orders]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a saját rendeléseket.' });
  }
});

// POST /api/orders/:id/confirm-payment - Kártyás fizetés ellenőrzése a Stripe-nál
router.post('/:id/confirm-payment', authenticateToken, async (req, res) => {
  const orderId = parseInt(req.params.id, 10);
  const { sessionId } = req.body;

  try {
    const order = await getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'A rendelés nem található.' });
    }
    if (order.felhasznalo_id !== req.user.id) {
      return res.status(403).json({ error: 'Ez nem a te rendelésed.' });
    }

    // Már kifizetett rendelésnél nincs teendő (az oldal frissítése nem hiba)
    if (order.fizetes_statusz === 'kifizetve') {
      return res.json({ message: 'A fizetés sikeres.', orderId });
    }

    if (!sessionId || sessionId !== order.stripe_session_id) {
      return res.status(400).json({ error: 'Érvénytelen fizetési azonosító.' });
    }

    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (!isSessionPaidForOrder(session, orderId)) {
      return res.status(400).json({ error: 'A fizetés még nem érkezett meg.' });
    }

    await markOrderPaid(orderId);
    res.json({ message: 'A fizetés sikeres.', orderId });
  } catch (err) {
    console.error('[Hiba - POST /api/orders/:id/confirm-payment]:', err.message);
    res.status(500).json({ error: 'Nem sikerült ellenőrizni a fizetést.' });
  }
});

module.exports = router;
