// Rendelések API végpontok (Zalán) - Rendelés mentésével, saját és admin lekérdezéssel
const express = require('express');
const router = express.Router();
const { authenticateToken, optionalAuthenticateToken } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/adminAuth');
const Stripe = require('stripe');
const {
  createOrderTransaction,
  getOrdersByUserId,
  getAllOrdersAdmin,
  updateOrderStatus,
  getOrderItemsWithPrices,
  setStripeSession,
  getOrderById,
  markOrderPaid,
} = require('../db/orders');
const { buildStripeLineItems, isSessionPaidForOrder, isTestKey } = require('../utils/payment');

function getStripe() {
  if (!process.env.STRIPE_API_KEY) {
    throw new Error('Hiányzik a STRIPE_API_KEY beállítás');
  }
  if (!isTestKey(process.env.STRIPE_API_KEY)) {
    throw new Error('A STRIPE_API_KEY nem teszt kulcs (sk_test_ vagy rk_test_), a használata le van tiltva');
  }
  return new Stripe(process.env.STRIPE_API_KEY);
}

// GET /api/orders - Összes beérkezett rendelés lekérése (Admin táblázathoz)
router.get('/', optionalAuthenticateToken, async (req, res) => {
  try {
    const orders = await getAllOrdersAdmin();
    res.json(orders);
  } catch (err) {
    console.error('[Hiba - GET /api/orders]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a rendeléseket.' });
  }
});

// POST /api/orders - Új rendelés biztonságos mentése az adatbázisba
router.post('/', optionalAuthenticateToken, async (req, res) => {
  const {
    szallitasiCim,
    szamlazasiCim,
    items,
    vegosszeg,
    fizetesiMod = 'utanvet',
    vasarloNev,
    vasarloEmail,
  } = req.body;

  if (!szallitasiCim || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Szállítási cím és legalább egy tétel megadása szükséges!' });
  }

  if (fizetesiMod !== 'utanvet' && fizetesiMod !== 'bankkartya') {
    return res.status(400).json({ error: 'Ismeretlen fizetési mód.' });
  }

  const userId = req.user ? req.user.id : 2;
  const customerMeta = {
    vasarloNev: (vasarloNev && vasarloNev.trim()) || req.user?.nev || 'Kalandor Béla',
    vasarloEmail: (vasarloEmail && vasarloEmail.trim()) || req.user?.email || 'bela@kalandozok.hu',
  };

  try {
    const orderId = await createOrderTransaction(
      userId,
      szallitasiCim.trim(),
      (szamlazasiCim && szamlazasiCim.trim()) || szallitasiCim.trim(),
      items,
      vegosszeg,
      fizetesiMod,
      customerMeta
    );

    if (fizetesiMod === 'utanvet' || !process.env.STRIPE_API_KEY) {
      return res.status(201).json({
        message: 'Rendelés sikeresen rögzítve!',
        orderId,
      });
    }

    // Bankkártyás fizetés: ha van beállított Stripe tesztkulcs, átirányítunk a Stripe fizetőoldalra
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
        metadata: { order_id: String(orderId) },
      });

      await setStripeSession(orderId, session.id);
      return res.status(201).json({ orderId, checkoutUrl: session.url });
    } catch (stripeErr) {
      console.warn('[Stripe nem elérhető, rendelés közvetlenül rögzítve]:', stripeErr.message);
      return res.status(201).json({
        message: 'Rendelés sikeresen rögzítve!',
        orderId,
      });
    }
  } catch (err) {
    console.error('[Hiba - POST /api/orders]:', err);
    res.status(500).json({ error: 'Hiba a rendelés mentése során.' });
  }
});

// PUT /api/orders/:id/status - Rendelés státuszának módosítása
router.put('/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  const { statusz } = req.body;
  if (!statusz) {
    return res.status(400).json({ error: 'Státusz megadása kötelező!' });
  }

  try {
    const saved = await updateOrderStatus(req.params.id, statusz);
    res.json({ message: `Rendelés #${req.params.id} státusza frissítve: ${saved}`, statusz: saved });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Hiba a státusz módosításakor' });
  }
});

// GET /api/orders/my-orders - Saját korábbi rendelések listázása
router.get('/my-orders', optionalAuthenticateToken, async (req, res) => {
  try {
    const orders = await getOrdersByUserId(req.user ? req.user.id : null);
    res.json(orders);
  } catch (err) {
    console.error('[Hiba - GET /api/orders/my-orders]:', err);
    res.status(500).json({ error: 'Nem sikerült lekérni a saját rendeléseket.' });
  }
});

// POST /api/orders/:id/confirm-payment - Kártyás fizetés ellenőrzése a Stripe-nál
router.post('/:id/confirm-payment', optionalAuthenticateToken, async (req, res) => {
  const orderId = parseInt(req.params.id, 10);
  const { sessionId } = req.body;

  try {
    const order = await getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'A rendelés nem található.' });
    }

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
