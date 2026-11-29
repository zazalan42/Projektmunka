// Rendelések API végpontok (Zalán) - Rendelés mentésével, saját és admin lekérdezéssel
const express = require('express');
const router = express.Router();
const { authenticateToken, optionalAuthenticateToken } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/adminAuth');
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
const { buildStripeLineItems, isSessionPaidForOrder, getStripe, meetsStripeMinimum } = require('../utils/payment');
const { parseId, parseIntInRange, cleanString, isValidEmail } = require('../utils/validate');
const { priceCustomPotion } = require('../utils/potionPricing');
const { sendOrderInvoice } = require('../utils/invoice');

// Egy rendelésben legfeljebb ennyi féle tétel és tételenként ennyi darab lehet
const MAX_TETEL = 50;
const MAX_DARAB = 999;

// A kliens által küldött tétellista ellenőrzése: csak termék azonosító és darabszám számít,
// az árat a szerver az adatbázisból veszi. Az azonos termékek darabszáma összeadódik.
// Az egyedi főzetek (egyedi: true) árát a hozzávalókból a szerver számolja ki.
function normalizeOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_TETEL) return null;
  const osszesitett = new Map();
  const egyediTetelek = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') return null;
    const darabszam = parseIntInRange(item.darabszam ?? item.mennyiseg ?? 1, 1, MAX_DARAB);
    if (!darabszam) return null;

    if (item.egyedi === true) {
      const nev = cleanString(item.nev, 100);
      const egysegar = priceCustomPotion(item.osszetevok);
      if (!nev || !egysegar) return null;
      egyediTetelek.push({ egyedi_nev: nev, darabszam, egysegar });
      continue;
    }

    const termekId = parseId(item.termek_id ?? item.id);
    if (!termekId) return null;
    osszesitett.set(termekId, (osszesitett.get(termekId) || 0) + darabszam);
  }
  const lista = [];
  for (const [termek_id, darabszam] of osszesitett) {
    if (darabszam > MAX_DARAB) return null;
    lista.push({ termek_id, darabszam });
  }
  return [...lista, ...egyediTetelek];
}

// Kártyás fizetés nem indítható: a rendelést töröljük, így a készlet is visszakerül
async function cancelUnpayableOrder(orderId) {
  try {
    await updateOrderStatus(orderId, 'Törölve');
  } catch (cancelErr) {
    console.error('[Hiba - Rendelés visszavonása]:', cancelErr.message);
  }
}

// GET /api/orders - Összes beérkezett rendelés lekérése (Admin táblázathoz)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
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
  const body = req.body || {};
  const fizetesiMod = body.fizetesiMod ?? 'utanvet';
  const szallitasiCim = cleanString(body.szallitasiCim, 500);
  const szamlazasiCim = cleanString(body.szamlazasiCim, 500, { kotelezo: false });
  const vasarloNev = cleanString(body.vasarloNev, 100, { kotelezo: false });
  const vasarloEmail = cleanString(body.vasarloEmail, 150, { kotelezo: false });
  const items = normalizeOrderItems(body.items);

  if (!szallitasiCim || !Array.isArray(body.items) || body.items.length === 0) {
    return res.status(400).json({ error: 'Szállítási cím és legalább egy tétel megadása szükséges!' });
  }
  if (!items) {
    return res.status(400).json({
      error: `Érvénytelen tétel a rendelésben! Tételenként 1-${MAX_DARAB} db rendelhető, egyedi főzetben 1-3 hozzávaló lehet.`,
    });
  }
  if (szamlazasiCim === null || vasarloNev === null || vasarloEmail === null) {
    return res.status(400).json({ error: 'Túl hosszú vagy hibás vásárlói adat!' });
  }
  if (vasarloEmail && !isValidEmail(vasarloEmail)) {
    return res.status(400).json({ error: 'Érvénytelen email cím!' });
  }
  if (fizetesiMod !== 'utanvet' && fizetesiMod !== 'bankkartya') {
    return res.status(400).json({ error: 'Ismeretlen fizetési mód.' });
  }

  // Bankkártyás fizetésnél előre ellenőrizzük, hogy a Stripe be van-e állítva, így nem marad fizetetlen rendelés
  let stripe = null;
  if (fizetesiMod === 'bankkartya') {
    try {
      stripe = getStripe();
    } catch (stripeErr) {
      console.warn('[Stripe nincs beállítva]:', stripeErr.message);
      return res.status(503).json({ error: 'A bankkártyás fizetés jelenleg nem elérhető, válassz utánvétet!' });
    }
  }

  const userId = req.user ? req.user.id : null;
  const customerMeta = {
    vasarloNev: vasarloNev || req.user?.nev || null,
    vasarloEmail: vasarloEmail || req.user?.email || null,
  };

  let orderId;
  let vegosszeg;
  try {
    ({ orderId, vegosszeg } = await createOrderTransaction(
      userId,
      szallitasiCim,
      szamlazasiCim || szallitasiCim,
      items,
      fizetesiMod,
      customerMeta
    ));
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('[Hiba - POST /api/orders]:', err);
    return res.status(500).json({ error: 'Hiba a rendelés mentése során.' });
  }

  if (fizetesiMod === 'utanvet') {
    // Utánvétnél rögtön megy a számla (fizetendő átvételkor), a választ nem várakoztatja
    sendOrderInvoice(orderId);
    return res.status(201).json({ message: 'Rendelés sikeresen rögzítve!', orderId, vegosszeg });
  }

  // A Stripe ennél kisebb összeget nem terhel
  if (!meetsStripeMinimum(vegosszeg)) {
    await cancelUnpayableOrder(orderId);
    return res.status(400).json({
      error: 'Bankkártyával legalább 18 ezüst (175 Ft) értékben lehet fizetni, kisebb rendelésnél válassz utánvétet!',
    });
  }

  // Bankkártyás fizetés: átirányítunk a Stripe fizetőoldalra
  try {
    // A CLIENT_URL a CORS miatt vesszővel elválasztott lista is lehet: a visszatérés az első címre megy
    const clientUrl = String(process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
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
    return res.status(201).json({ orderId, vegosszeg, checkoutUrl: session.url });
  } catch (stripeErr) {
    console.error('[Hiba - Stripe munkamenet]:', stripeErr.message);
    await cancelUnpayableOrder(orderId);
    return res.status(502).json({ error: 'A bankkártyás fizetés indítása nem sikerült, próbáld újra később!' });
  }
});

// PUT /api/orders/:id/status - Rendelés státuszának módosítása
router.put('/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  const orderId = parseId(req.params.id);
  const { statusz } = req.body || {};
  if (!orderId) {
    return res.status(404).json({ error: 'A rendelés nem található.' });
  }
  if (!statusz || typeof statusz !== 'string') {
    return res.status(400).json({ error: 'Státusz megadása kötelező!' });
  }

  try {
    const saved = await updateOrderStatus(orderId, statusz);
    res.json({ message: `Rendelés #${orderId} státusza frissítve: ${saved}`, statusz: saved });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('[Hiba - PUT /api/orders/:id/status]:', err);
    res.status(500).json({ error: 'Hiba a státusz módosításakor' });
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
router.post('/:id/confirm-payment', optionalAuthenticateToken, async (req, res) => {
  const orderId = parseId(req.params.id);
  const { sessionId } = req.body || {};
  if (!orderId) {
    return res.status(404).json({ error: 'A rendelés nem található.' });
  }

  try {
    const order = await getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'A rendelés nem található.' });
    }

    // A munkamenet azonosítót mindig ellenőrizzük, így idegen rendelés fizetési állapota nem kérdezhető le
    if (typeof sessionId !== 'string' || !order.stripe_session_id || sessionId !== order.stripe_session_id) {
      return res.status(400).json({ error: 'Érvénytelen fizetési azonosító.' });
    }
    // Már kifizetett (pl. a webhook megelőzte a visszatérő oldalt): nem kérdezzük újra a Stripe-ot
    if (order.fizetes_statusz === 'kifizetve') {
      return res.json({ message: 'A fizetés sikeres.', orderId });
    }

    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (!isSessionPaidForOrder(session, orderId)) {
      return res.status(400).json({ error: 'A fizetés még nem érkezett meg.' });
    }

    // Ha a webhook már kifizetettre állította, ő küldte a számlát is
    if (await markOrderPaid(orderId)) {
      sendOrderInvoice(orderId);
    }
    res.json({ message: 'A fizetés sikeres.', orderId });
  } catch (err) {
    console.error('[Hiba - POST /api/orders/:id/confirm-payment]:', err.message);
    res.status(500).json({ error: 'Nem sikerült ellenőrizni a fizetést.' });
  }
});

module.exports = router;
